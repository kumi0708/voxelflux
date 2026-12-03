const WIDTH = 96;
const HEIGHT = 54;
const CELLS = WIDTH * HEIGHT;
const FPS = 5;
const MAX_SECONDS = 60;
const MODEL = 'onnx-community/depth-anything-v2-small';

export function attachConverter({ onPreview, onSample }) {
  const byId = id => document.getElementById(id);
  const panel = byId('converter-panel');
  const backdrop = byId('panel-backdrop');
  const input = byId('source-file');
  const video = byId('source-preview');
  const image = byId('source-image');
  const ranges = byId('range-controls');
  const start = byId('range-start');
  const end = byId('range-end');
  const startLabel = byId('start-label');
  const endLabel = byId('end-label');
  const lengthLabel = byId('length-label');
  const convertButton = byId('start-convert');
  const cancelButton = byId('cancel-convert');
  const status = byId('convert-status');
  const progress = byId('convert-progress');
  const download = byId('download');
  let sourceUrl = null;
  let downloadUrl = null;
  let sourceKind = null;
  let converting = false;
  let cancelled = false;
  let estimatorPromise = null;

  function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    return `${minutes}:${String(Math.floor(seconds % 60)).padStart(2, '0')}.${Math.floor(seconds * 10) % 10}`;
  }

  function setStatus(message, percent = null) {
    status.textContent = message;
    if (percent !== null) progress.value = percent;
  }

  function setBusy(value) {
    converting = value;
    convertButton.disabled = value || !sourceKind;
    input.disabled = value;
    byId('voxel-file').disabled = value;
    start.disabled = value;
    end.disabled = value;
    cancelButton.hidden = !value;
  }

  function clearDownload() {
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    downloadUrl = null;
    download.hidden = true;
    download.removeAttribute('href');
  }

  function openPanel() {
    panel.hidden = false;
    backdrop.hidden = false;
  }

  function closePanel() {
    if (converting) cancelled = true;
    panel.hidden = true;
    backdrop.hidden = true;
  }

  function updateRange(which) {
    const duration = video.duration;
    let from = Number(start.value);
    let to = Number(end.value);
    if (which === 'start') {
      from = Math.min(from, duration - 0.1);
      if (to <= from) to = Math.min(duration, from + 0.1);
      if (to - from > MAX_SECONDS) to = Math.min(duration, from + MAX_SECONDS);
    } else {
      to = Math.max(0.1, to);
      if (from >= to) from = Math.max(0, to - 0.1);
      if (to - from > MAX_SECONDS) from = Math.max(0, to - MAX_SECONDS);
    }
    start.value = from;
    end.value = to;
    startLabel.textContent = formatTime(from);
    endLabel.textContent = formatTime(to);
    lengthLabel.textContent = (to - from).toFixed(1);
    video.pause();
    video.currentTime = which === 'start' ? from : to;
  }

  async function prepareFile(file) {
    sourceKind = null;
    convertButton.disabled = true;
    clearDownload();
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    sourceUrl = URL.createObjectURL(file);
    video.hidden = true;
    image.hidden = true;
    ranges.hidden = true;
    progress.value = 0;
    const isImage = file.type.startsWith('image/') || /\.(png|jpe?g|webp|gif)$/i.test(file.name);
    const isVideo = file.type.startsWith('video/') || /\.(mp4|mov|webm|m4v)$/i.test(file.name);
    if (!isImage && !isVideo) throw new Error('動画または画像ファイルを選んでください。');
    if (isImage) {
      image.src = sourceUrl;
      await image.decode();
      if (!image.naturalWidth || !image.naturalHeight) throw new Error('画像を読み込めません。');
      image.hidden = false;
      sourceKind = 'image';
      setStatus(`画像 ${image.naturalWidth} × ${image.naturalHeight}。変換できます。`, 0);
    } else {
      video.src = sourceUrl;
      await new Promise((resolve, reject) => {
        video.onloadedmetadata = resolve;
        video.onerror = () => reject(new Error('この動画をブラウザで再生できません。MP4 (H.264) を試してください。'));
        video.load();
      });
      if (!Number.isFinite(video.duration) || video.duration < 0.1) throw new Error('動画の長さを読み取れません。');
      video.hidden = false;
      ranges.hidden = false;
      start.max = video.duration.toFixed(1);
      end.max = video.duration.toFixed(1);
      start.value = 0;
      end.value = Math.min(15, video.duration).toFixed(1);
      updateRange('end');
      sourceKind = 'video';
      setStatus(`動画 ${formatTime(video.duration)}。変換区間を選んでください。`, 0);
    }
    convertButton.disabled = false;
  }

  async function getEstimator() {
    if (!estimatorPromise) {
      estimatorPromise = (async () => {
        const { pipeline } = await import('./vendor/transformers.bundle.js');
        return pipeline('depth-estimation', MODEL, {
          dtype: 'q8',
          progress_callback: event => {
            if (event.status === 'progress' && Number.isFinite(event.progress)) {
              setStatus(`深度モデルを準備中… ${Math.round(event.progress)}%`, 2 + event.progress * 0.08);
            }
          },
        });
      })().catch(error => {
        estimatorPromise = null;
        throw error;
      });
    }
    return estimatorPromise;
  }

  async function seekFrame(seconds) {
    if (video.readyState >= 2 && Math.abs(video.currentTime - seconds) < 0.005) return;
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        video.removeEventListener('seeked', done);
        reject(new Error('動画フレームの読み込みがタイムアウトしました。'));
      }, 15000);
      function done() {
        clearTimeout(timeout);
        resolve();
      }
      video.addEventListener('seeked', done, { once: true });
      video.currentTime = seconds;
    });
  }

  function drawContained(context, source, width, height) {
    const sourceWidth = source.videoWidth || source.naturalWidth;
    const sourceHeight = source.videoHeight || source.naturalHeight;
    const scale = Math.min(width / sourceWidth, height / sourceHeight);
    const drawnWidth = sourceWidth * scale;
    const drawnHeight = sourceHeight * scale;
    context.fillStyle = '#090d14';
    context.fillRect(0, 0, width, height);
    context.drawImage(source, (width - drawnWidth) / 2, (height - drawnHeight) / 2, drawnWidth, drawnHeight);
  }

  async function convert(file) {
    const from = sourceKind === 'video' ? Number(start.value) : 0;
    const to = sourceKind === 'video' ? Number(end.value) : 0;
    const duration = sourceKind === 'video' ? to - from : 0;
    if (sourceKind === 'video' && (duration <= 0 || duration > MAX_SECONDS + 0.01)) {
      throw new Error('0.1 秒以上、60 秒以下の区間を選んでください。');
    }
    const count = sourceKind === 'image' ? 1 : Math.ceil(duration * FPS);
    const bytes = new Uint8Array(16 + count * CELLS * 4);
    const view = new DataView(bytes.buffer);
    bytes.set([86, 88, 76, 49]); // VXL1
    view.setUint16(4, WIDTH, true);
    view.setUint16(6, HEIGHT, true);
    view.setUint16(8, sourceKind === 'image' ? 0 : FPS, true);
    view.setUint16(10, count, true);
    view.setFloat32(12, duration, true);
    const modelCanvas = document.createElement('canvas');
    modelCanvas.width = 384;
    modelCanvas.height = 216;
    const modelContext = modelCanvas.getContext('2d', { willReadFrequently: true });
    const colorCanvas = document.createElement('canvas');
    colorCanvas.width = WIDTH;
    colorCanvas.height = HEIGHT;
    const colorContext = colorCanvas.getContext('2d', { willReadFrequently: true });
    setStatus('深度モデルを準備しています。初回はダウンロードに時間がかかります…', 2);
    const estimator = await getEstimator();
    if (cancelled) return null;
    video.pause();
    for (let frame = 0; frame < count; frame++) {
      if (cancelled) return null;
      if (sourceKind === 'video') {
        const at = Math.min(to - 0.001, from + (frame + 0.5) / FPS);
        await seekFrame(at);
      }
      const source = sourceKind === 'image' ? image : video;
      drawContained(modelContext, source, 384, 216);
      drawContained(colorContext, source, WIDTH, HEIGHT);
      const colors = colorContext.getImageData(0, 0, WIDTH, HEIGHT).data;
      const { depth } = await estimator(modelCanvas);
      const channels = depth.channels || 1;
      for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) {
        const cell = y * WIDTH + x;
        const colorAt = cell * 4;
        const target = 16 + (frame * CELLS + cell) * 4;
        const sx = Math.min(depth.width - 1, Math.floor((x + 0.5) * depth.width / WIDTH));
        const sy = Math.min(depth.height - 1, Math.floor((y + 0.5) * depth.height / HEIGHT));
        bytes[target] = colors[colorAt];
        bytes[target + 1] = colors[colorAt + 1];
        bytes[target + 2] = colors[colorAt + 2];
        bytes[target + 3] = depth.data[(sy * depth.width + sx) * channels];
      }
      setStatus(`変換中… ${frame + 1} / ${count} フレーム`, 10 + 90 * (frame + 1) / count);
      await new Promise(requestAnimationFrame);
    }
    return { bytes, fps: sourceKind === 'image' ? 0 : FPS, count, duration, name: file.name };
  }

  function showResult(result) {
    clearDownload();
    downloadUrl = URL.createObjectURL(new Blob([result.bytes], { type: 'application/octet-stream' }));
    download.href = downloadUrl;
    download.download = result.name.replace(/\.[^.]+$/, '') + '.vxl';
    download.hidden = false;
    onPreview(result);
    setStatus(`${result.count} フレームを変換しました。設定画面を閉じると立体プレビューが見られます。`, 100);
  }

  function parseVoxelFile(bytes, name) {
    if (bytes.length < 16 || String.fromCharCode(...bytes.subarray(0, 4)) !== 'VXL1') throw new Error('VXL1 ファイルではありません。');
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (view.getUint16(4, true) !== WIDTH || view.getUint16(6, true) !== HEIGHT) throw new Error('このファイルの解像度には対応していません。');
    const fps = view.getUint16(8, true);
    const count = view.getUint16(10, true);
    const duration = view.getFloat32(12, true);
    if (!count || bytes.length !== 16 + count * CELLS * 4 || (count > 1 && (!fps || duration <= 0))) throw new Error('ファイルの長さが不正です。');
    return { bytes, fps, count, duration, name };
  }

  byId('open-converter').onclick = openPanel;
  byId('close-converter').onclick = closePanel;
  backdrop.onclick = closePanel;
  byId('restore-sample').onclick = () => {
    onSample();
    setStatus('サンプルに戻しました。', 0);
    closePanel();
  };
  cancelButton.onclick = () => { cancelled = true; setStatus('中止しています…'); };
  start.oninput = () => updateRange('start');
  end.oninput = () => updateRange('end');
  input.onchange = async () => {
    const file = input.files?.[0];
    if (!file) return;
    try { await prepareFile(file); }
    catch (error) { sourceKind = null; convertButton.disabled = true; setStatus(error.message, 0); }
  };
  convertButton.onclick = async () => {
    const file = input.files?.[0];
    if (!file || converting) return;
    cancelled = false;
    setBusy(true);
    try {
      const result = await convert(file);
      if (result && !cancelled) showResult(result);
      else setStatus('変換を中止しました。', 0);
    } catch (error) {
      setStatus(`変換できませんでした: ${error.message}`, 0);
    } finally {
      setBusy(false);
    }
  };
  byId('voxel-file').onchange = async event => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    try {
      const result = parseVoxelFile(new Uint8Array(await file.arrayBuffer()), file.name);
      onPreview(result);
      setStatus(`${result.count} フレームを開きました。設定画面を閉じると表示されます。`, 100);
    } catch (error) { setStatus(error.message, 0); }
  };
}
