# Как выпустить новую версию

Репозиторий: [`Bkaclcat/Moy-Dnevnik`](https://github.com/Bkaclcat/Moy-Dnevnik) (публичный).

Приложение при входе запрашивает:

```
https://api.github.com/repos/Bkaclcat/Moy-Dnevnik/releases/latest
```

и берёт из ответа `tag_name` (версия) и APK-файл из `assets`. Поэтому новый выпуск должен быть **обычным опубликованным релизом** (не draft и не prerelease) с тегом вида `vX.Y` и прикреплённым APK.

## Обязательные правила

1. **Имя APK-файла в каждом релизе — `Moy-Dnevnik.apk`.** Тогда постоянная ссылка `https://github.com/Bkaclcat/Moy-Dnevnik/releases/latest/download/Moy-Dnevnik.apk` всегда ведёт на последнюю версию.
2. **Тег релиза — `vX.Y`** (например, `v3.9`), заголовок — `Мой дневник X.Y`. Тело релиза попадает в окно обновления в приложении, поэтому пишите его коротко и по-русски.
3. **Подпись и имя пакета не меняются:** `by.rd.moydnevnik`, ключ `rd` из `C:\ai\keystore.jks`. Если подпись изменится, Android не установит обновление поверх старой версии. Keystore и пароли в репозиторий не попадают.
4. **Версия внутри приложения должна совпадать с тегом:** `APPV` в `index.html`, `versionName` в манифесте и `versionCode` (увеличивается на 1) в `AndroidManifest.xml` / `apktool.yml`.
5. **В `APP_CHANGELOG` в `index.html` добавляется запись для новой версии** — она попадёт в «Что нового».
6. **Ссылка на GitHub зашита в двух местах:** JS-код обновления в `index.html` и обработчик внешних ссылок в `MainActivity$1.smali` (префикс `https://github.com/Bkaclcat/Moy-Dnevnik/releases`). При переименовании репозитория их нужно обновить и выпустить новую версию.

## Порядок выпуска

1. Внести изменения в `C:\ai\apk_src\assets\index.html`, увеличить `APPV` и дополнить `APP_CHANGELOG`.
2. В `C:\ai\apk_src\AndroidManifest.xml` и `C:\ai\apk_src\apktool.yml` увеличить `versionCode` на 1 и выставить новый `versionName`.
3. Собрать и подписать APK (Java 17, apktool и uber-apk-signer лежат в `C:\Users\Rodion\apk-tools`):

   ```powershell
   node C:\Temp\opencode\prep_build.js   # копирует apk_src в apk_src_mine и сверяет версию
   java -jar C:\Users\Rodion\apk-tools\apktool.jar b C:\Temp\opencode\apk_src_mine -o C:\Temp\opencode\build_39.apk
   java -jar C:\Users\Rodion\apk-tools\uber-apk-signer.jar -a C:/Temp/opencode/build_39.apk --ks C:/ai/keystore.jks --ksAlias rd --ksPass <пароль> --ksKeyPass <пароль> -o C:/Temp/opencode/signed_39
   ```

   Готовый файл: `C:\Temp\opencode\signed_39\build_39-aligned-signed.apk`. Проверить, что подпись — `CN=Moy Dnevnik, O=RD, C=BY`, SHA-256 `6b2b5278…dc97`.

4. Проверить приложение на эмуляторе/телефоне: установка поверх прошлой версии, сохранность данных, появление окна обновления при наличии более нового релиза.
5. Опубликовать релиз. Файл нужно положить во временную папку именно с именем `Moy-Dnevnik.apk`:

   ```powershell
   Copy-Item C:\Temp\opencode\signed_39\build_39-aligned-signed.apk C:\Temp\opencode\release\Moy-Dnevnik.apk -Force
   & 'C:\Program Files\GitHub CLI\gh.exe' release create v3.9 C:\Temp\opencode\release\Moy-Dnevnik.apk `
     --repo Bkaclcat/Moy-Dnevnik --title "Мой дневник 3.9" --notes-file C:\Temp\opencode\release\notes.md --latest
   ```

6. Проверить, что API отдаёт новый релиз и ссылка скачивания работает:

   ```powershell
   & 'C:\Program Files\GitHub CLI\gh.exe' api repos/Bkaclcat/Moy-Dnevnik/releases/latest --jq '.tag_name, (.assets[] | .name + " " + .browser_download_url)'
   ```

После публикации релиза пользователи увидят предложение обновиться при следующем входе в приложение. Старые релизы трогать не нужно. Если в новый релиз нужно внести правку до того, как его увидели пользователи, замените ассет (`gh release upload v3.9 ... --clobber`) и обновите описание (`gh release edit v3.9 --notes-file ...`).
