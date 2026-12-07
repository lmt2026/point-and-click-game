// Dialogue: a queue of {who, text} lines with a typewriter reveal. Click (or
// Space) reveals the rest of the line, then moves to the next; the last line
// closes the box. One job: turn lines into what the renderer draws.
export class DialogueBox {
  constructor() {
    this.lines = [];
    this.index = 0;
    this.shown = 0; // characters revealed of the current line
    this.onClose = null;
  }

  get open() {
    return this.lines.length > 0;
  }

  get current() {
    return this.open ? this.lines[this.index] : null;
  }

  openLines(lines, onClose = null) {
    this.lines = lines.slice();
    this.index = 0;
    this.shown = 0;
    this.onClose = onClose;
  }

  close() {
    this.lines = [];
    this.index = 0;
    this.shown = 0;
    const cb = this.onClose;
    this.onClose = null;
    if (cb) cb();
  }

  /** Reveal one more character; called every frame while a line is showing. */
  tick() {
    const line = this.current;
    if (!line) return;
    if (this.shown < line.text.length) this.shown += 1;
  }

  get lineDone() {
    const line = this.current;
    return !line || this.shown >= line.text.length;
  }

  /** Click/space: finish the line, or advance, or close at the end. */
  advance() {
    const line = this.current;
    if (!line) return;
    if (this.shown < line.text.length) {
      this.shown = line.text.length;
      return;
    }
    this.index += 1;
    this.shown = 0;
    if (this.index >= this.lines.length) this.close();
  }
}
