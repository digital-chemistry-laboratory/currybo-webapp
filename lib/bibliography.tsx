import fs from "node:fs";

import { Cite } from "@citation-js/core";
import "@citation-js/plugin-bibtex";
import "@citation-js/plugin-csl";

import type { CSLJSON } from "@citation-js/core";

class Bibliography {
  citations: CSLJSON[] = [];
  citeKeys: string[] = [];
  literature: CSLJSON[] = [];

  constructor() {
    this.getBibliography();
  }

  getBibliography() {
    const path = `${process.cwd()}/public/literature/literature.bib`;
    const bibliography = fs.readFileSync(path, "utf8");

    const citeObj = new Cite(bibliography);
    this.literature = citeObj.format("data", { format: "object" });
  }

  cite(citeKey: string) {
    const citations = this.literature.filter((l) => l.id === citeKey);
    if (citations.length === 0)
      return (
        <span className="italic text-red-500">
          The citeKey <b>{citeKey}</b> was not found
        </span>
      );

    const citation = citations[0];
    const citeObj = new Cite(citation);

    if (!this.citeKeys.includes(citeKey)) {
      this.citations = [...this.citations, citation];
      this.citeKeys = [...this.citeKeys, citeKey];
    }

    const formatted = citeObj.format("citation", {
      format: "html",
      template: "apa",
    });

    if (citation.URL) {
      return (
        <a
          href={citation.URL}
          target="_blank"
          dangerouslySetInnerHTML={{ __html: formatted }}
        />
      );
    }

    return <span dangerouslySetInnerHTML={{ __html: formatted }} />;
  }

  references() {
    const citeObj = new Cite(this.citations);
    const formatted = citeObj.format("bibliography", {
      format: "html",
      template: "apa",
    });

    return (
      <div dangerouslySetInnerHTML={{ __html: formatted }} className="mt-4" />
    );
  }
}

const bib = new Bibliography();

export default bib;
