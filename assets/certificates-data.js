/* Reconstructs the supplied certificate previews from same-origin text chunks.
   No third-party image host is used; the site's CSP permits same-origin fetch and data images. */
(() => {
  "use strict";

  const certificateChunks = {
    be10x: {
      expectedLength: 11944,
      files: [
        "assets/certificates-data/be10x-0.txt",
        "assets/certificates-data/be10x-1.txt",
        "assets/certificates-data/be10x-2.txt",
        "assets/certificates-data/be10x-3.txt"
      ]
    },
    ibbi: {
      expectedLength: 12912,
      files: [
        "assets/certificates-data/ibbi-0.txt",
        "assets/certificates-data/ibbi-1.txt",
        "assets/certificates-data/ibbi-2.txt",
        "assets/certificates-data/ibbi-3.txt",
        "assets/certificates-data/ibbi-4.txt"
      ]
    }
  };

  async function loadCertificatePreview(id, config) {
    const chunks = await Promise.all(config.files.map(async (path) => {
      const response = await fetch("/" + path, { cache: "force-cache" });
      if (!response.ok) {
        throw new Error("Unable to load certificate image part: " + path);
      }
      return (await response.text()).trim();
    }));

    const base64 = chunks.join("");
    if (
      base64.length !== config.expectedLength ||
      base64.length % 4 !== 0 ||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)
    ) {
      throw new Error("Certificate image data failed its integrity check: " + id);
    }

    const dataUrl = "data:image/webp;base64," + base64;
    document.querySelectorAll('[data-certificate-image="' + id + '"]').forEach((image) => {
      image.src = dataUrl;
    });
    document.querySelectorAll('[data-certificate-link="' + id + '"]').forEach((link) => {
      link.href = dataUrl;
    });
  }

  Object.entries(certificateChunks).forEach(([id, config]) => {
    loadCertificatePreview(id, config).catch((error) => {
      console.error("Certificate preview could not be loaded:", error);
    });
  });
})();
