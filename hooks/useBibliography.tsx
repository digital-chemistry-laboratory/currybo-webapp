import { useEffect, useState } from "react";

import axios from "axios";

import { Cite } from "@citation-js/core";
import "@citation-js/plugin-bibtex";
import "@citation-js/plugin-csl";

import type { CSLJSON } from "@citation-js/core";

export default function useBibliography() {
  const [bibFile, setBibFile] = useState<CSLJSON[] | null>(null);

  const fetchBibFile = async () => {
    const res = await axios.get("/literature/literature.bib");
    const bibObj = new Cite(res.data).format("data", { format: "object" });
    setBibFile(bibObj);
  };

  useEffect(() => {
    fetchBibFile();
  }, []);

  class Bibliography {
    bibFile = bibFile;

    getCitation = (citeKey: string) => {
      if (!bibFile) return <></>;

      const citation = bibFile.find((entry) => entry.id === citeKey);
      if (citation === undefined) {
        return <p>The citeKey {citeKey} was not found</p>;
      }

      const citeObj = new Cite(citation);
      const formatted = citeObj.format("bibliography", {
        format: "html",
        template: "apa",
      });

      return (
        <div
          dangerouslySetInnerHTML={{ __html: formatted }}
          className="text-sm"
        />
      );
    };
  }

  return new Bibliography();
}
