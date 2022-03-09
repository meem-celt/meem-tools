import { Directive, Input, ElementRef, HostListener, Renderer2 } from "@angular/core";

@Directive({ selector: '[clipboard]' })
export class ClipboardDirective {

  constructor(private cell: ElementRef, private renderer: Renderer2) {}

  clipboard: HTMLElement;

  @Input("clipboard") payload: string;
  @Input() dark:boolean = false;


  @HostListener('mouseenter') onMouseEnter() {
    if (!this.clipboard) { this.show(); }
  }

  @HostListener('mouseleave') onMouseLeave() {
    if (this.clipboard) { this.hide(); }
  }

  show() {
    this.createClipboardIcon();
  }

  hide() {
    this.renderer.removeChild(document.body, this.clipboard);
    this.clipboard = null;
  }

  createClipboardIcon() {
    this.clipboard = this.renderer.createElement('a');
    this.setClipboardAttributes();

    this.renderer.appendChild(
      this.cell.nativeElement,
      this.clipboard
    );
  }

  setClipboardAttributes() {
    this.renderer.addClass(this.clipboard, 'ml-1');
    this.renderer.addClass(this.clipboard, 'cursor');

    this.renderer.addClass(this.clipboard, 'ng-tooltip');
    this.renderer.addClass(this.clipboard, 'ng-tooltip-right');
    this.clipboard.setAttribute('tooltip', 'Copy to Clipboard');
    this.clipboard.setAttribute('container', 'body');
    this.clipboard.setAttribute('placement', 'right');
    
    const icon = this.renderer.createElement('img');
    icon.setAttribute('src', './assets/icons/Copy.svg');

    this.clipboard.appendChild(icon);

    this.clipboard.addEventListener('click', () => {
      this.createEventListener();
    })
  }

  createEventListener() {
    if (!this.payload)
      return;

    let listener = (e: ClipboardEvent) => {
      let clipboard = e.clipboardData || window["clipboardData"];
      clipboard.setData("text", this.payload.toString());
      e.preventDefault();

    };

    document.addEventListener("copy", listener, false)
    document.execCommand("copy");
    document.removeEventListener("copy", listener, false);
    this.clipboard.removeAttribute('tooltip');
    this.clipboard.setAttribute('tooltip', 'Copied!');
  }
}