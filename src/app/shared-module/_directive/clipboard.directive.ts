import { Directive, Input, Output, ElementRef, EventEmitter, HostListener, Renderer2 } from "@angular/core";

@Directive({ selector: '[clipboard]' })
export class ClipboardDirective {

  constructor(private cell: ElementRef, private renderer: Renderer2) {}

  clipboard: HTMLElement;

  @Input("clipboard")
  public payload: string;

  @Output("copied")
  public copied: EventEmitter<string> = new EventEmitter<string>();

  @HostListener('mouseenter') onMouseEnter() {
    if (!this.clipboard) { this.show(); }
  }

  @HostListener('mouseleave') onMouseLeave() {
    if (this.clipboard) { this.hide(); }
  }

  show() {
    this.create();
    console.log('abcd');
  }

  hide() {
    this.renderer.removeChild(document.body, this.clipboard);
  }

  create() {
    this.clipboard = this.renderer.createElement('span');

    const anchor = this.renderer.createElement('a');

    this.renderer.appendChild(
      this.clipboard,
      this.renderer.createElement('<a tooltip="hello" containerClass="text-nowrap" id="copy-icon" placement="right" container="body" triggers="hover">asasas</a>')
    );
  }

  getCopyIcon() {
    return document.getElementById('copy-icon').matches(':hover') ? './assets/icons/CopyWhite.svg': './assets/icons/Copy.svg'
  }

  get tooltipText() {
    return 'Copy to clipboard'; 
  }


  @HostListener('click') onClick() {
    this.payload = this.cell.nativeElement.innerText;

    if (!this.payload)
      return;

    let listener = (e: ClipboardEvent) => {
      let clipboard = e.clipboardData || window["clipboardData"];
      clipboard.setData("text", this.payload.toString());
      e.preventDefault();

      this.copied.emit(this.payload);
    };

    document.addEventListener("copy", listener, false)
    document.execCommand("copy");
    document.removeEventListener("copy", listener, false);
  }
}