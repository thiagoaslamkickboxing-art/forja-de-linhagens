package com.forjadelinhagens.app;

import android.content.res.AssetManager;
import android.net.Uri;
import android.util.Log;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeWebViewClient;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.FilterInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.RandomAccessFile;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Pacote Completo dentro do app (docs/PLANO_CAPACITOR.md, opção D).
 *
 * O APK leva só o pacote Essencial (build "vite build --mode app" marca esses arquivos com inApk no
 * asset-manifest.json). Para cada pedido de recurso (img/, videos/, music/...), na ordem:
 *   1. está no APK  -> o servidor local do Capacitor responde (comportamento normal);
 *   2. já foi baixado -> responde do disco (getFilesDir()/forja-pack/<caminho>);
 *   3. online       -> baixa do site, grava no disco e responde;
 *   4. senão        -> 404, e o jogo usa a arte padrão (tryRarArt / efeito procedural).
 * Assim os ~31 pontos de carregamento do jogo não mudam: os caminhos continuam "img/x_R.png".
 *
 * Endpoints internos usados por src/services/asset-manager.js no app:
 *   /__forja/pack-status -> {"img/a.png":"<hash>", ...} do que está gravado no disco
 *   /__forja/pack-clear  -> apaga o que foi baixado
 */
public class ForjaWebViewClient extends BridgeWebViewClient {

    private static final String TAG = "ForjaPack";
    // Site publicado (branch main). Os arquivos do Completo têm o mesmo caminho lá.
    static final String REMOTE = "https://forja-de-linhagens.thiagoaslamkickboxing.workers.dev/";
    private static final String[] DIRS = { "img/", "videos/", "video/", "music/", "sfx/", "audio/", "fonts/", "vendor/" };

    private final Bridge bridge;
    private final File packDir;
    private final AssetManager assets;
    private final Set<String> inApk = new HashSet<>();
    private volatile boolean indexLoaded = false;
    private boolean indexHasFlags = false;
    private final Map<String, Object> locks = new ConcurrentHashMap<>();

    public ForjaWebViewClient(Bridge bridge) {
        super(bridge);
        this.bridge = bridge;
        this.packDir = new File(bridge.getContext().getFilesDir(), "forja-pack");
        this.assets = bridge.getContext().getAssets();
    }

    @Override
    public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
        try {
            WebResourceResponse r = handle(request);
            if (r != null) return r;
        } catch (Exception e) {
            Log.w(TAG, "falha ao interceptar " + request.getUrl(), e);
        }
        return super.shouldInterceptRequest(view, request);
    }

    private WebResourceResponse handle(WebResourceRequest request) throws IOException {
        if (!"GET".equalsIgnoreCase(request.getMethod())) return null;
        Uri u = request.getUrl();
        if (u.getHost() == null || !u.getHost().equals(bridge.getHost())) return null;
        String path = u.getPath();
        if (path == null) return null;
        while (path.startsWith("/")) path = path.substring(1);

        if (path.equals("__forja/pack-status")) return json(packStatus().toString());
        if (path.equals("__forja/pack-clear")) {
            deleteTree(packDir);
            return json("{\"ok\":true}");
        }
        if (!isResource(path)) return null;

        ensureIndex();
        if (isInApk(path)) return null; // servidor local do Capacitor

        File f = new File(packDir, path);
        if (!f.getCanonicalPath().startsWith(packDir.getCanonicalPath() + File.separator)) return notFound();
        String v = u.getQueryParameter("v");
        Object lock = locks.computeIfAbsent(path, k -> new Object());
        synchronized (lock) {
            boolean have = f.isFile();
            boolean fresh = have && (v == null || v.equals(readText(sidecar(f))));
            if (!fresh) {
                if (download(path, v, f)) have = true;
            }
            if (!have) return notFound();
        }
        return serveFile(f, path, request.getRequestHeaders());
    }

    private boolean isResource(String path) {
        for (String d : DIRS) if (path.startsWith(d)) return true;
        return false;
    }

    private void ensureIndex() {
        if (indexLoaded) return;
        synchronized (this) {
            if (indexLoaded) return;
            try (InputStream in = assets.open("public/asset-manifest.json")) {
                JSONArray files = new JSONObject(readAll(in)).getJSONArray("files");
                for (int i = 0; i < files.length(); i++) {
                    JSONObject o = files.getJSONObject(i);
                    if (o.has("inApk")) { indexHasFlags = true; inApk.add(o.getString("path")); }
                }
            } catch (Exception e) {
                Log.w(TAG, "asset-manifest.json do APK ilegível; conferindo arquivo a arquivo", e);
            }
            indexLoaded = true;
        }
    }

    private boolean isInApk(String path) {
        if (indexHasFlags) return inApk.contains(path);
        // build sem modo app: confere direto no APK
        try (InputStream in = assets.open("public/" + path)) {
            return true;
        } catch (IOException e) {
            return false;
        }
    }

    private boolean download(String path, String v, File dest) {
        if (download(path, path, v, dest)) return true;
        // O site publicado pode estar atrás do app: artes que o app pede em .webp ainda podem existir lá só em .png.
        // O WebView reconhece a imagem pelo conteúdo, então o .png gravado no lugar do .webp funciona.
        if (path.toLowerCase().endsWith(".webp")) return download(path.substring(0, path.length() - 5) + ".png", path, v, dest);
        return false;
    }

    private boolean download(String remotePath, String path, String v, File dest) {
        HttpURLConnection c = null;
        File tmp = new File(dest.getPath() + ".tmp");
        try {
            String url = REMOTE + Uri.encode(remotePath, "/") + (v != null ? "?v=" + Uri.encode(v) : "");
            c = (HttpURLConnection) new URL(url).openConnection();
            c.setConnectTimeout(8000);
            c.setReadTimeout(30000);
            c.setInstanceFollowRedirects(true);
            if (c.getResponseCode() != 200) return false;
            File parent = dest.getParentFile();
            if (parent != null && !parent.isDirectory() && !parent.mkdirs()) return false;
            try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(tmp)) {
                byte[] buf = new byte[64 * 1024];
                int n;
                while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
            }
            if (dest.exists() && !dest.delete()) return false;
            if (!tmp.renameTo(dest)) return false;
            writeText(sidecar(dest), v != null ? v : "");
            return true;
        } catch (IOException e) {
            return false; // offline ou site fora do ar: segue com o que houver no disco
        } finally {
            if (c != null) c.disconnect();
            if (tmp.exists()) tmp.delete();
        }
    }

    private WebResourceResponse serveFile(File f, String path, Map<String, String> reqHeaders) throws IOException {
        String mime = mimeOf(path);
        long len = f.length();
        Map<String, String> h = new HashMap<>();
        h.put("Access-Control-Allow-Origin", "*");
        h.put("Accept-Ranges", "bytes");
        h.put("Cache-Control", "no-cache");
        String range = null;
        if (reqHeaders != null) for (Map.Entry<String, String> e : reqHeaders.entrySet()) {
            if ("range".equalsIgnoreCase(e.getKey())) range = e.getValue();
        }
        if (range != null && range.startsWith("bytes=")) {
            // vídeos: o <video> pede pedaços (bytes=início-fim)
            String[] p = range.substring(6).split("-", -1);
            long start = 0, end = len - 1;
            try {
                if (!p[0].isEmpty()) start = Long.parseLong(p[0].trim());
                if (p.length > 1 && !p[1].isEmpty()) end = Math.min(len - 1, Long.parseLong(p[1].trim()));
            } catch (NumberFormatException ignored) {}
            if (start < len && start <= end) {
                final long count = end - start + 1;
                RandomAccessFile raf = new RandomAccessFile(f, "r");
                raf.seek(start);
                InputStream in = new LimitedStream(new FileInputStream(raf.getFD()), count, raf);
                h.put("Content-Range", "bytes " + start + "-" + end + "/" + len);
                h.put("Content-Length", String.valueOf(count));
                return new WebResourceResponse(mime, null, 206, "Partial Content", h, in);
            }
        }
        h.put("Content-Length", String.valueOf(len));
        return new WebResourceResponse(mime, null, 200, "OK", h, new FileInputStream(f));
    }

    private JSONObject packStatus() {
        JSONObject o = new JSONObject();
        walk(packDir, "", o);
        return o;
    }

    private void walk(File dir, String prefix, JSONObject out) {
        File[] list = dir.listFiles();
        if (list == null) return;
        for (File f : list) {
            String rel = prefix + f.getName();
            if (f.isDirectory()) walk(f, rel + "/", out);
            else if (!rel.endsWith(".v") && !rel.endsWith(".tmp")) {
                try { out.put(rel, readText(sidecar(f))); } catch (Exception ignored) {}
            }
        }
    }

    private static File sidecar(File f) { return new File(f.getPath() + ".v"); }

    private static String mimeOf(String path) {
        String p = path.toLowerCase();
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";
        if (p.endsWith(".webp")) return "image/webp";
        if (p.endsWith(".gif")) return "image/gif";
        if (p.endsWith(".svg")) return "image/svg+xml";
        if (p.endsWith(".mp4")) return "video/mp4";
        if (p.endsWith(".webm")) return "video/webm";
        if (p.endsWith(".m4a")) return "audio/mp4";
        if (p.endsWith(".mp3")) return "audio/mpeg";
        if (p.endsWith(".ogg")) return "audio/ogg";
        if (p.endsWith(".wav")) return "audio/wav";
        if (p.endsWith(".woff2")) return "font/woff2";
        if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".js") || p.endsWith(".mjs")) return "text/javascript";
        return "application/octet-stream";
    }

    private static WebResourceResponse json(String body) {
        Map<String, String> h = new HashMap<>();
        h.put("Cache-Control", "no-store");
        return new WebResourceResponse("application/json", "utf-8", 200, "OK", h,
            new ByteArrayInputStream(body.getBytes(StandardCharsets.UTF_8)));
    }

    private static WebResourceResponse notFound() {
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<>(),
            new ByteArrayInputStream(new byte[0]));
    }

    private static String readAll(InputStream in) throws IOException {
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        byte[] buf = new byte[16 * 1024];
        int n;
        while ((n = in.read(buf)) > 0) b.write(buf, 0, n);
        return b.toString("UTF-8");
    }

    private static String readText(File f) {
        if (!f.isFile()) return "";
        try (InputStream in = new FileInputStream(f)) { return readAll(in).trim(); } catch (IOException e) { return ""; }
    }

    private static void writeText(File f, String s) throws IOException {
        try (OutputStream out = new FileOutputStream(f)) { out.write(s.getBytes(StandardCharsets.UTF_8)); }
    }

    private static void deleteTree(File f) {
        File[] list = f.listFiles();
        if (list != null) for (File c : list) deleteTree(c);
        f.delete();
    }

    /** Lê no máximo "remaining" bytes e fecha o arquivo junto. */
    private static class LimitedStream extends FilterInputStream {
        private long remaining;
        private final RandomAccessFile raf;
        LimitedStream(InputStream in, long count, RandomAccessFile raf) { super(in); this.remaining = count; this.raf = raf; }
        @Override public int read() throws IOException {
            if (remaining <= 0) return -1;
            int b = super.read();
            if (b >= 0) remaining--;
            return b;
        }
        @Override public int read(byte[] b, int off, int len) throws IOException {
            if (remaining <= 0) return -1;
            int n = super.read(b, off, (int) Math.min(len, remaining));
            if (n > 0) remaining -= n;
            return n;
        }
        @Override public void close() throws IOException { super.close(); raf.close(); }
    }
}
