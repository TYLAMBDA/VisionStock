import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Bell,
  Camera,
  CheckCircle2,
  Pause,
  Play,
  Plus,
  Puzzle,
  RefreshCw,
  Search,
  SwitchCamera,
  Upload,
  X
} from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';
import { openNotifications } from '../lib/events';
import { ThemeToggle } from '../components/ThemeToggle';
import { materialImage } from '../lib/materialImage';
import { useData } from '../lib/DataContext';
import { api } from '../lib/api';

interface DetectionBox {
  name: string;
  confidence: string;
  top: string;
  width: string;
  height: string;
  color: string;
  labelTextClass: string;
  left?: string;
  right?: string;
  align?: 'left' | 'right';
}

interface RecognitionItem {
  recordId?: string;
  name: string;
  sku: string;
  quantity: string;
  unit?: string;
  confidence: string;
  color: string;
  image?: string;
}

interface TimelineEntry {
  time: string;
  name: string;
  quantity: string;
  color: string;
  textColor: string;
}

interface RecognitionLiveResponse {
  sourceImage?: string | null;
  detectionBoxes?: DetectionBox[];
  recognitionPool?: RecognitionItem[];
  timelineItems?: TimelineEntry[];
  fallback?: boolean;
}

export default function Recognition() {
  const { materials, refreshData, recognitionLive, updateRecognitionLive } = useData();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const [isCorrectionModalOpen, setIsCorrectionModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [sourceImage, setSourceImage] = useState(recognitionLive?.sourceImage || `/materials/${encodeURIComponent('棒针')}.jpg`);
  const [detectionBoxes, setDetectionBoxes] = useState<DetectionBox[]>(recognitionLive?.detectionBoxes || []);
  const [recognitionPool, setRecognitionPool] = useState<RecognitionItem[]>(recognitionLive?.recognitionPool || []);
  const [timelineItems, setTimelineItems] = useState<TimelineEntry[]>(recognitionLive?.timelineItems || []);
  const [isFallbackModel, setIsFallbackModel] = useState(Boolean(recognitionLive?.fallback));
  const [exitingRecordId, setExitingRecordId] = useState<string | null>(null);
  const [keyword, setKeyword] = useState('');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraDeviceIndex, setCameraDeviceIndex] = useState(0);

  const filteredRecognitionPool = useMemo(() => {
    const text = keyword.trim().toLowerCase();
    if (!text) return recognitionPool;
    return recognitionPool.filter((item) =>
      [item.name, item.sku, item.quantity, item.confidence]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(text))
    );
  }, [keyword, recognitionPool]);

  const filteredTimelineItems = useMemo(() => {
    const text = keyword.trim().toLowerCase();
    if (!text) return timelineItems;
    return timelineItems.filter((item) =>
      [item.name, item.quantity, item.time]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(text))
    );
  }, [keyword, timelineItems]);

  useEffect(() => {
    return () => {
      cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const clearRecognitionResults = () => {
    setDetectionBoxes([]);
    setRecognitionPool([]);
    setTimelineItems([]);
    setExitingRecordId(null);
    updateRecognitionLive({
      detectionBoxes: [],
      recognitionPool: [],
      timelineItems: []
    });
  };

  const clearDetectionBoxes = () => {
    setDetectionBoxes([]);
    updateRecognitionLive({ detectionBoxes: [] });
  };

  const applyLiveState = (payload: RecognitionLiveResponse, overrideSourceImage?: string) => {
    const nextState = {
      sourceImage: overrideSourceImage || payload.sourceImage || sourceImage || `/materials/${encodeURIComponent('棒针')}.jpg`,
      detectionBoxes: payload.detectionBoxes || [],
      recognitionPool: payload.recognitionPool || [],
      timelineItems: payload.timelineItems || [],
      fallback: Boolean(payload.fallback),
    };
    setSourceImage(nextState.sourceImage);
    setDetectionBoxes(nextState.detectionBoxes);
    setRecognitionPool(nextState.recognitionPool);
    setTimelineItems(nextState.timelineItems);
    setIsFallbackModel(nextState.fallback);
    updateRecognitionLive(nextState);
  };

  const runRecognition = async (options?: { materialId?: string; sourceUri?: string; previewImage?: string; sourceImageData?: string }) => {
    const material = materials[Math.floor(Math.random() * Math.max(materials.length, 1))] || materials[0];
    setIsRunning(true);
    try {
      const res = await api.post('/recognition/run', {
        scenario: 'recognition',
        material_id: options?.sourceUri || options?.sourceImageData ? undefined : options?.materialId || material?.id,
        source_uri: options?.sourceUri,
        source_image_data: options?.sourceImageData,
        operator: 'admin'
      });
      applyLiveState(res, options?.previewImage);
      await refreshData();
      toast.success(res.fallback ? '识别已刷新，当前为兼容回退结果' : '识别完成，结果池与时间线已更新');
    } catch (error: any) {
      toast.error('实时识别失败: ' + error.message);
    } finally {
      setIsRunning(false);
    }
  };

  const startCamera = async (switchDevice = false) => {
    if (!navigator.mediaDevices?.getUserMedia) {
      toast.error('当前浏览器不支持本地摄像头访问');
      return;
    }

    const previousStream = cameraStreamRef.current;
    const devices = await navigator.mediaDevices.enumerateDevices().catch(() => []);
    const cameras = devices.filter((device) => device.kind === 'videoinput');
    const nextIndex = switchDevice && cameras.length > 0 ? (cameraDeviceIndex + 1) % cameras.length : cameraDeviceIndex;
    const nextDevice = cameras[nextIndex];
    const constraints: MediaStreamConstraints[] = [
      nextDevice?.deviceId ? { video: { deviceId: { ideal: nextDevice.deviceId } }, audio: false } : { video: true, audio: false },
      { video: { width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false },
      { video: true, audio: false }
    ];

    let stream: MediaStream | null = null;
    let lastError: unknown = null;
    for (const constraint of constraints) {
      try {
        stream = await navigator.mediaDevices.getUserMedia(constraint);
        break;
      } catch (error) {
        lastError = error;
      }
    }

    if (!stream) {
      setIsCameraActive(false);
      throw lastError instanceof Error ? lastError : new Error('Could not start video source');
    }

    previousStream?.getTracks().forEach((track) => track.stop());
    cameraStreamRef.current = stream;
    setCameraDeviceIndex(nextIndex);
    setIsCameraActive(true);
    clearDetectionBoxes();

    if (videoRef.current) {
      videoRef.current.srcObject = stream;
      videoRef.current.muted = true;
      await videoRef.current.play();
    }

    toast.success(switchDevice ? '已切换到本地摄像头' : '已连接本地摄像头');
  };

  const captureCameraFrame = async (recognize: boolean) => {
    if (!isCameraActive || !videoRef.current) {
      toast.info('请先连接本地摄像头');
      try {
        await startCamera(false);
      } catch (error: any) {
        toast.error('无法连接本地摄像头: ' + (error?.message || '请检查浏览器权限'));
      }
      return;
    }

    const video = videoRef.current;
    if (!video.videoWidth || !video.videoHeight) {
      toast.error('摄像头画面尚未就绪');
      return;
    }

    const canvas = canvasRef.current || document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    if (!context) {
      toast.error('截图失败：无法读取画面');
      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const frame = canvas.toDataURL('image/jpeg', 0.92);
    clearRecognitionResults();
    setSourceImage(frame);
    updateRecognitionLive({ sourceImage: frame });

    if (recognize) {
      await runRecognition({ sourceImageData: frame, previewImage: frame });
    } else {
      toast.success('截图已保存到当前识别画面');
    }
  };

  const handleStartRecognition = async () => {
    if (isCameraActive) {
      await captureCameraFrame(true);
      return;
    }
    await runRecognition();
  };

  const handleSelectImage = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const previewImage = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error || new Error('Failed to read image file'));
      reader.readAsDataURL(file);
    });
    cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
    cameraStreamRef.current = null;
    setIsCameraActive(false);
    setSourceImage(previewImage);
    updateRecognitionLive({ sourceImage: previewImage });
    await runRecognition({ sourceImageData: previewImage, previewImage });
    event.target.value = '';
  };

  const handleSwitchCamera = async () => {
    try {
      await startCamera(isCameraActive);
    } catch (error: any) {
      toast.error('无法连接本地摄像头: ' + (error?.message || '请检查浏览器权限'));
    }
  };

  const handleScreenshot = async () => {
    await captureCameraFrame(true);
  };

  const handlePause = () => {
    cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
    cameraStreamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
    toast.success('识别任务已暂停');
  };

  const handleQuickInbound = async (item: RecognitionItem) => {
    try {
      const material = materials.find((row) => row.name === item.name || row.sku === item.sku);
      if (!material) {
        toast.error('未找到对应物料: ' + item.name);
        return;
      }

      await api.post('/inbound', {
        batch_code: `AUTO-${Date.now()}`,
        supplier: 'System',
        operator: 'admin',
        note: '实时识别一键入库',
        recognition_record_id: item.recordId,
        items: [{ material_id: material.id, quantity: Number(item.quantity) }]
      });

      if (item.recordId) {
        setExitingRecordId(item.recordId);
        window.setTimeout(() => {
          setRecognitionPool((prev) => prev.filter((row) => row.recordId !== item.recordId));
          setExitingRecordId((current) => (current === item.recordId ? null : current));
        }, 240);
      }

      await refreshData();
      toast.success(`已将 ${item.quantity} ${item.unit} ${item.name} 入库`);
    } catch (error: any) {
      toast.error('入库失败: ' + error.message);
    }
  };

  const handleCorrection = (item: RecognitionItem) => {
    setSelectedItem({ ...item, image: item.image || materialImage(item.name) });
    setIsCorrectionModalOpen(true);
  };

  return (
    <>
      <header className="sticky top-0 z-40 flex w-full items-center justify-between border-b border-outline-variant/20 bg-surface-color/80 px-8 py-4 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <h2 className="font-headline text-xl font-bold tracking-tight text-primary">实时识别工作台</h2>
          <span className="rounded-full bg-secondary-container px-3 py-1 text-xs font-bold text-on-secondary-container">
            {isFallbackModel ? '兼容回退模式' : 'YOLO 实时识别'}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" size={16} />
            <input
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              type="text"
              placeholder="搜索识别物料或批次"
              className="w-64 rounded-full bg-surface-container-low py-2 pl-10 pr-4 text-sm text-on-surface placeholder:text-on-surface-variant/50 transition-all focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={openNotifications}
              className="cursor-pointer rounded-full p-2 text-on-surface-variant transition-colors hover:bg-surface-container-low"
            >
              <Bell size={20} />
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="flex flex-1 flex-col space-y-6 overflow-auto p-6">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleSelectImage}
        />
        <canvas ref={canvasRef} className="hidden" />
        <div className="flex h-full flex-col gap-6 lg:flex-row">
          <div className="flex flex-1 flex-col space-y-4">
            <div className="relative min-h-[400px] flex-1 overflow-hidden rounded-2xl bg-zinc-900 shadow-lg">
              <div className="absolute left-0 right-0 top-0 z-10 flex items-center justify-between bg-gradient-to-b from-black/60 to-transparent p-4">
                <div className="flex items-center space-x-2 text-white">
                  <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-rose-500" />
                  <span className="text-sm font-bold uppercase tracking-widest">
                    {isRunning ? 'Recognition Running' : 'Live Recognition Ready'}
                  </span>
                </div>
              </div>

              <div className="absolute inset-0 h-full w-full bg-[#3b4142]">
                <img
                  alt="Craft materials"
                  className={`h-full w-full object-cover transition-opacity ${isCameraActive ? 'opacity-0' : 'opacity-60'}`}
                  src={sourceImage}
                />
                <video
                  ref={videoRef}
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity ${isCameraActive ? 'opacity-80' : 'opacity-0'}`}
                  muted
                  playsInline
                  autoPlay
                />
                <div className="pointer-events-none absolute inset-0 p-8">
                  {detectionBoxes.map((box, index) => (
                    <div
                      key={`${box.name}-${index}`}
                      className="absolute rounded-sm border-2"
                      style={{
                        top: box.top,
                        left: box.left,
                        right: box.right,
                        width: box.width,
                        height: box.height,
                        borderColor: box.color
                      }}
                    >
                      <div
                        className={`absolute -top-6 rounded-sm px-1.5 py-0.5 text-xs font-bold whitespace-nowrap ${box.labelTextClass} ${
                          box.align === 'right' ? 'right-0' : 'left-0'
                        }`}
                        style={{ backgroundColor: box.color }}
                      >
                        {`${box.name} (${box.confidence})`}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-xl border border-outline-variant/20 bg-surface-lowest/90 p-3 shadow-lg backdrop-blur-sm">
                <div className="flex space-x-3">
                  <button
                    onClick={handleStartRecognition}
                    className="flex items-center rounded-lg bg-primary px-6 py-2 text-on-primary shadow-md shadow-primary/30 transition-colors hover:bg-primary/90 disabled:opacity-60"
                    disabled={isRunning}
                  >
                    {isRunning ? <RefreshCw size={16} className="mr-2 animate-spin" /> : <Play size={16} className="mr-2" fill="currentColor" />}
                    <span className="font-bold">{isRunning ? '识别中...' : '开始识别'}</span>
                  </button>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isRunning}
                    className="flex items-center rounded-lg border border-outline-variant/50 bg-surface-lowest px-6 py-2 text-on-surface transition-colors hover:bg-surface-container-low disabled:opacity-60"
                  >
                    <Upload size={16} className="mr-2" />
                    <span className="font-bold">选择图片</span>
                  </button>
                  <button
                    onClick={handlePause}
                    className="flex items-center rounded-lg border border-outline-variant/50 bg-surface-lowest px-6 py-2 text-on-surface transition-colors hover:bg-surface-container-low"
                  >
                    <Pause size={16} className="mr-2" fill="currentColor" />
                    <span className="font-bold">暂停</span>
                  </button>
                </div>
                <div className="flex space-x-3">
                  <button
                    onClick={handleScreenshot}
                    disabled={isRunning}
                    className="flex items-center rounded-lg border border-outline-variant/50 bg-surface-lowest px-4 py-2 text-on-surface transition-colors hover:bg-surface-container-low"
                  >
                    <Camera size={16} className="mr-2" />
                    <span className="font-bold">截图</span>
                  </button>
                  <button
                    onClick={handleSwitchCamera}
                    disabled={isRunning}
                    className="flex items-center rounded-lg border border-outline-variant/50 bg-surface-lowest px-4 py-2 text-on-surface transition-colors hover:bg-surface-container-low"
                  >
                    <SwitchCamera size={16} className="mr-2" />
                    <span className="font-bold">切换摄像头</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex w-full flex-col overflow-hidden rounded-2xl border border-outline-variant/20 bg-surface-lowest shadow-sm lg:w-96">
            <div className="border-b border-outline-variant/20 bg-surface-container-low/50 p-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-headline text-lg font-bold text-on-surface">识别结果池</h3>
                {isFallbackModel && (
                  <span className="rounded-full bg-secondary-container px-3 py-1 text-[10px] font-bold text-on-secondary-container">
                    Fallback
                  </span>
                )}
              </div>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto p-4">
              <AnimatePresence initial={false}>
                {filteredRecognitionPool.map((item) => (
                  <motion.div
                    key={item.recordId || item.sku}
                    layout
                    initial={{ opacity: 0, y: 14, scale: 0.98 }}
                    animate={{
                      opacity: exitingRecordId === item.recordId ? 0 : 1,
                      y: exitingRecordId === item.recordId ? -10 : 0,
                      scale: exitingRecordId === item.recordId ? 0.96 : 1
                    }}
                    exit={{ opacity: 0, y: -10, scale: 0.96 }}
                    transition={{ duration: 0.24, ease: 'easeInOut' }}
                    className="origin-top"
                  >
                    <ResultCard
                      name={item.name}
                      sku={item.sku}
                      quantity={item.quantity}
                      confidence={item.confidence}
                      image={item.image || materialImage(item.name)}
                      color={item.color}
                      onCorrect={() => handleCorrection(item)}
                      onInbound={() => handleQuickInbound(item)}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
              {filteredRecognitionPool.length === 0 && (
                <div className="rounded-xl border border-dashed border-outline-variant/20 bg-surface-container-lowest p-5 text-sm text-on-surface-variant">
                  {keyword.trim() ? '没有匹配的识别结果' : '暂无识别结果，点击开始识别后会同步到结果池。'}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-outline-variant/20 bg-surface-lowest p-6 shadow-sm">
          <h3 className="mb-6 font-headline text-lg font-bold text-on-surface">识别时间线</h3>
          <div className="relative">
            <div className="absolute left-8 right-8 top-5 h-1 rounded-full bg-surface-container">
              <div className="absolute left-0 top-0 h-full w-[60%] rounded-full bg-primary" />
            </div>
            <div className="relative flex items-start justify-between">
              {filteredTimelineItems.map((item, index) => (
                <TimelineItem
                  key={`${item.name}-${item.time}-${index}`}
                  time={item.time}
                  name={item.name}
                  quantity={item.quantity}
                  color={item.color}
                  textColor={item.textColor}
                  icon={<Puzzle size={16} />}
                  border={index < 2 ? 'border-surface-lowest' : 'border-surface-container'}
                />
              ))}
              <div className="relative z-10 flex w-32 flex-col items-center">
                <button
                  onClick={() => toast.success('手动补录面板待接入')}
                  className="flex h-10 w-10 items-center justify-center rounded-full border-4 border-surface-container bg-secondary text-on-secondary-container shadow-md transition-colors hover:bg-secondary/90"
                >
                  <Plus size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ManualCorrectionModal
        isOpen={isCorrectionModalOpen}
        onClose={() => setIsCorrectionModalOpen(false)}
        item={selectedItem}
        onSave={(updatedItem: any) => {
          setRecognitionPool((prev) => prev.map((item) => (item.sku === updatedItem.sku ? { ...item, ...updatedItem } : item)));
        }}
      />
    </>
  );
}

function ResultCard({ name, sku, quantity, confidence, image, color, icon, iconBg, onCorrect, onInbound }: any) {
  return (
    <div className="mb-4 flex items-center rounded-xl border border-outline-variant/20 bg-surface-container-lowest p-3 shadow-sm">
      <div className={`relative flex h-16 w-16 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg ${iconBg || 'bg-surface-container'}`}>
        {image ? <img alt={name} className="h-full w-full object-cover" src={image} /> : <div className="text-on-secondary-container opacity-80">{icon}</div>}
        <div className="absolute bottom-0 left-0 right-0 bg-black/60 py-0.5 text-center text-[10px] font-bold text-white">{confidence}</div>
      </div>
      <div className="ml-3 flex-1">
        <h4 className="line-clamp-1 text-sm font-bold text-on-surface">{name}</h4>
        <p className="mt-0.5 text-xs text-on-surface-variant">SKU: {sku}</p>
        <p className={`mt-1 text-sm font-extrabold ${color}`}>x {quantity}</p>
      </div>
      <div className="ml-2 flex flex-col space-y-2">
        <button
          onClick={onInbound}
          className="rounded-md bg-primary px-3 py-1.5 text-xs font-bold text-on-primary transition-colors hover:bg-primary/90"
        >
          一键入库
        </button>
        <button
          onClick={onCorrect}
          className="rounded-md border border-outline-variant/50 bg-surface-lowest px-3 py-1.5 text-xs font-bold text-on-surface transition-colors hover:bg-surface-container-low"
        >
          手动修正
        </button>
      </div>
    </div>
  );
}

function TimelineItem({ time, name, quantity, color, textColor, icon, border = 'border-surface-lowest' }: any) {
  return (
    <div className="relative z-10 flex w-32 flex-col items-center">
      <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-full border-4 ${border} ${color} text-white shadow-md`}>{icon}</div>
      <div className="text-center">
        <div className="text-xs text-on-surface-variant">{time} 识别完成</div>
        <div className="mt-1 text-sm font-bold text-on-surface">
          {name} <span className={textColor}>x {quantity}</span>
        </div>
      </div>
    </div>
  );
}

function ManualCorrectionModal({ isOpen, onClose, item, onSave }: { isOpen: boolean; onClose: () => void; item: any; onSave: (item: any) => void; }) {
  if (!item) return null;
  const [formData, setFormData] = useState({ name: item.name, sku: item.sku, quantity: item.quantity });

  React.useEffect(() => {
    if (item) setFormData({ name: item.name, sku: item.sku, quantity: item.quantity });
  }, [item]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm"
          />
          <div className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="pointer-events-auto relative flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-3xl border border-outline-variant/30 bg-surface shadow-2xl dark:bg-surface-container-low"
            >
              <div className="absolute -inset-1 z-[-1] bg-gradient-to-r from-secondary/20 via-tertiary/20 to-primary/20 opacity-50 blur-xl" />

              <div className="relative flex items-center justify-between border-b border-outline-variant/20 bg-gradient-to-r from-zinc-50 to-white px-6 py-6 dark:from-zinc-800/50 dark:to-zinc-900">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-secondary to-secondary-container text-on-secondary shadow-lg shadow-secondary/20">
                    <RefreshCw size={24} />
                  </div>
                  <div>
                    <h2 className="font-headline text-xl font-extrabold tracking-tight text-on-surface">手动修正识别结果</h2>
                    <p className="mt-1 text-xs text-on-surface-variant">
                      AI 识别置信度 <span className="font-bold text-tertiary">{item.confidence}</span>
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant transition-all hover:bg-surface-container hover:text-on-surface active:scale-95"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 space-y-6 overflow-y-auto p-6">
                <div className="flex justify-center">
                  <div className={`relative flex h-32 w-32 items-center justify-center overflow-hidden rounded-xl border-2 border-outline-variant/30 shadow-md ${item.iconBg || 'bg-surface-container'}`}>
                    {item.image ? <img alt={item.name} className="h-full w-full object-cover" src={item.image} /> : <div className="text-on-secondary-container opacity-80">{item.icon}</div>}
                    <div className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-[10px] font-bold text-white">
                      <AlertCircle size={12} />
                      待确认
                    </div>
                  </div>
                </div>

                <form className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">物料名称</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(event) => setFormData({ ...formData, name: event.target.value })}
                      className="w-full rounded-lg border-none bg-surface-container-low px-4 py-3 text-sm font-bold text-on-surface transition-all focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">SKU 编码</label>
                      <input
                        type="text"
                        value={formData.sku}
                        onChange={(event) => setFormData({ ...formData, sku: event.target.value })}
                        className="w-full rounded-lg border-none bg-surface-container-low px-4 py-3 font-mono text-sm text-on-surface transition-all focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">识别数量</label>
                      <input
                        type="number"
                        value={formData.quantity}
                        onChange={(event) => setFormData({ ...formData, quantity: event.target.value })}
                        className="w-full rounded-lg border-none bg-surface-container-low px-4 py-3 text-sm font-bold text-on-surface transition-all focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                  </div>

                  <div className="rounded-lg border border-tertiary-container/30 bg-tertiary-container/20 p-4">
                    <p className="text-xs leading-relaxed text-on-surface-variant">
                      <span className="font-bold text-tertiary">提示:</span> 修正后的结果会立即更新结果池显示，可继续人工复核后入库。
                    </p>
                  </div>
                </form>
              </div>

              <div className="flex justify-end gap-3 border-t border-outline-variant/20 bg-surface-container-lowest px-6 py-5 dark:bg-surface-container">
                <button onClick={onClose} className="rounded-full px-5 py-2.5 text-sm font-bold text-on-surface-variant transition-colors hover:bg-surface-container">
                  取消
                </button>
                <button
                  onClick={() => {
                    onSave({ ...item, ...formData });
                    toast.success('修正结果已保存');
                    onClose();
                  }}
                  className="flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-primary-container px-6 py-2.5 text-sm font-bold text-on-primary shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] hover:shadow-primary/40 active:scale-95"
                >
                  <CheckCircle2 size={16} />
                  确认修正
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
