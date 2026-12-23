# Third-Party Notices

Harakat Tashkeel builds upon open-source software created by the following authors and communities.

## Ichkil (Offline Neural Arabic Tashkeel Engine, v1.1.0 / ONNX v0.3.0)

- **Author:** Maaouia BenHamed (`@ichkil`)
- **Repository:** https://github.com/Ichkil/ichkil-js
- **Model:** https://huggingface.co/ichkil/ichkil (`v0.3.0`, `model.onnx`)
- **License:** **MIT License**

## ONNX Runtime Node (`onnxruntime-node@1.19.2`)

- **Author:** Microsoft Corporation
- **Repository:** https://github.com/microsoft/onnxruntime
- **License:** **MIT License**
- **Note:** The portable Windows build bundles the `win32/x64` native runtime binaries (`onnxruntime.dll`, `DirectML.dll`, `onnxruntime_binding.node`).

## Historical Attribution: Mishkal (v1.0.0)

Version 1.0.0 of Harakat Tashkeel originally used **[Mishkal](https://github.com/linuxscout/mishkal)** by **Taha Zerrouki (طه زروقي) / `@linuxscout`**. Although v1.1.0 replaces the offline engine with Ichkil ONNX, the project keeps this acknowledgment with gratitude to Taha Zerrouki and the Mishkal contributors (Abdelwahab Djoudi, Sohaib Afifi, Assem Chelli, Bassem Jarkas, Ibrahim Bounehasse, Mohamed Attia, Dr. Nada Ghoneim, Waleed Alhassan, Mohamed Chaaban, Mos'ab alZu'bi, Taha munzir, and Walid Ziouche).

## Other Runtime & npm Dependencies

- **docx** (MIT): Word `.docx` document generation
- **mammoth** (BSD-2-Clause): Word `.docx` text extraction
- **pdf-parse** (MIT): PDF text extraction
- **Node.js** (MIT): bundled inside the portable Windows release (`runtime/node.exe`)

## Fonts

- **Amiri** (SIL Open Font License 1.1): Arabic typography via Google Fonts
- **Plus Jakarta Sans** (SIL Open Font License 1.1): UI typography via Google Fonts
