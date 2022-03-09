import { Directive, Input, ElementRef, HostListener, Renderer2 } from "@angular/core";

@Directive({ selector: '[clipboard]' })
export class ClipboardDirective {

  constructor(private cell: ElementRef, private renderer: Renderer2) {}

  clipboard: HTMLElement;
  tooltip: HTMLElement;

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
    this.clipboard = this.renderer.createElement('span');
    this.setClipboardAttributes();

    this.renderer.appendChild(
      this.cell.nativeElement,
      this.clipboard
    );
  }

  setClipboardAttributes() {
    this.renderer.addClass(this.clipboard, 'ml-1');
    this.renderer.addClass(this.clipboard, 'cursor');
    this.renderer.addClass(this.clipboard, 'icon2-edit');

    this.tooltip = this.renderer.createElement('span');
    this.renderer.addClass(this.tooltip, 'ng-tooltip');
    this.renderer.addClass(this.tooltip, 'ng-tooltip-right');
    this.renderer.addClass(this.tooltip, 'tooltip');
    this.renderer.addClass(this.tooltip, 'ng-tooltip-show');
    this.tooltip.setAttribute('tooltip', 'Copy to Clipboard');
    this.tooltip.setAttribute('container', 'body');
    this.tooltip.setAttribute('placement', 'right');
    
    this.clipboard.addEventListener('mouseenter', () => {
      this.renderer.addClass(this.tooltip, 'tooltip');
      this.renderer.addClass(this.tooltip, 'ng-tooltip-show');
    });
    this.clipboard.addEventListener('mouseleave', () => {
      this.renderer.removeClass(this.tooltip, 'tooltip');
      this.renderer.removeClass(this.tooltip, 'ng-tooltip-show');
    });
    this.clipboard.addEventListener('click', () => {
      this.createEventListener();
    });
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
    this.tooltip.setAttribute('tooltip', 'Copied!');
  }
}