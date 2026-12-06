package studio.alora.teacher;

import android.content.SharedPreferences;
import android.content.res.AssetManager;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.appcompat.app.AppCompatActivity;
import androidx.webkit.WebViewAssetLoader;
import com.chaquo.python.PyObject;
import com.chaquo.python.Python;
import com.chaquo.python.android.AndroidPlatform;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

/** WebView com a interface (assets/www) + ponte para o motor Python (Chaquopy). Sem rede por padrão: o JS só chama o motor local. */
public class MainActivity extends AppCompatActivity {
    private PyObject api;

    /** Única ponte exposta ao JS. O motor valida o nome do método (lista PUBLIC) e os argumentos. */
    private class Bridge {
        @JavascriptInterface
        public String call(String method, String json) {
            try {
                return api.callAttr("dispatch", method, json).toString();
            } catch (Exception e) {
                return "{\"erro\":\"Falha interna no motor.\"}";
            }
        }
    }

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        if (!Python.isStarted()) Python.start(new AndroidPlatform(this));
        try {
            File bank = new File(getFilesDir(), "banco");
            SharedPreferences sp = getSharedPreferences("alora", MODE_PRIVATE);
            int ver = getPackageManager().getPackageInfo(getPackageName(), 0).versionCode;
            if (sp.getInt("banco_ver", -1) != ver || !bank.exists()) {   // copia o banco embutido quando o app é instalado/atualizado
                copyAssets(getAssets(), "banco", bank);
                sp.edit().putInt("banco_ver", ver).apply();
            }
            api = Python.getInstance().getModule("alora_teacher.api");
            api.callAttr("start", new File(getFilesDir(), "dados").getAbsolutePath(), bank.getAbsolutePath());
        } catch (Exception e) {
            throw new RuntimeException("Falha ao iniciar o motor", e);
        }
        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        WebView w = new WebView(this);
        setContentView(w);
        WebSettings s = w.getSettings();
        s.setJavaScriptEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setDomStorageEnabled(false);          // nada sensível em localStorage: o progresso fica no SQLite do motor
        w.addJavascriptInterface(new Bridge(), "Alora");
        w.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return loader.shouldInterceptRequest(r.getUrl());
            }
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !"appassets.androidplatform.net".equals(r.getUrl().getHost());   // bloqueia navegação externa
            }
        });
        w.loadUrl("https://appassets.androidplatform.net/assets/www/index.html");
    }

    private static void copyAssets(AssetManager am, String path, File dest) throws IOException {
        String[] list = am.list(path);
        if (list != null && list.length > 0) {
            dest.mkdirs();
            for (String n : list) copyAssets(am, path + "/" + n, new File(dest, n));
        } else {
            try (InputStream in = am.open(path); OutputStream out = new FileOutputStream(dest)) {
                byte[] buf = new byte[8192]; int n;
                while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
            }
        }
    }
}
