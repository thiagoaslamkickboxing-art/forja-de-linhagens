package com.forjadelinhagens.app;

import android.content.Intent;
import android.net.Uri;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/**
 * Salvar/enviar arquivo de texto (relatório do Grimório, partida exportada).
 * O WebView ignora <a download>; aqui o texto vira um arquivo no cache do app e abre a janela de compartilhar
 * do Android (salvar em Arquivos/Drive, mandar no WhatsApp...). Chamado de src/ui/profile.js (saveTextFile)
 * pela ponte: Capacitor.nativePromise("ForjaShare", "shareText", { name, text, mime }).
 * Substitui @capacitor/filesystem + @capacitor/share, que exigem o JDK 21 instalado só para compilar.
 */
@CapacitorPlugin(name = "ForjaShare")
public class ForjaSharePlugin extends Plugin {

    @PluginMethod
    public void shareText(PluginCall call) {
        String name = call.getString("name", "forja.txt");
        String text = call.getString("text", "");
        String mime = call.getString("mime", "text/plain");
        // só o nome do arquivo, sem pastas
        name = name.replaceAll("[\\\\/:*?\"<>|]", "_");
        try {
            File dir = new File(getContext().getCacheDir(), "compartilhar");
            if (!dir.isDirectory() && !dir.mkdirs()) throw new Exception("sem pasta de cache");
            File f = new File(dir, name);
            try (OutputStream out = new FileOutputStream(f)) {
                out.write(text.getBytes(StandardCharsets.UTF_8));
            }
            Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", f);
            Intent send = new Intent(Intent.ACTION_SEND);
            send.setType(mime.split(";")[0]);
            send.putExtra(Intent.EXTRA_STREAM, uri);
            send.putExtra(Intent.EXTRA_SUBJECT, name);
            send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            Intent chooser = Intent.createChooser(send, "Salvar ou enviar " + name);
            chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(chooser);
            JSObject ret = new JSObject();
            ret.put("ok", true);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Não deu para compartilhar: " + e.getMessage(), e);
        }
    }
}
