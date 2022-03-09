import { Directive, Input, ElementRef, HostListener, Renderer2 } from "@angular/core";

@Directive({ selector: '[clipboard]' })
export class ClipboardDirective {

  constructor(private cell: ElementRef, private renderer: Renderer2) { }

  clipboard: HTMLElement;
  tooltip: HTMLElement;

  @Input("clipboard") payload: string;
  @Input() dark: boolean = false;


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
    this.renderer.addClass(this.clipboard, 'icon3-clipboard');

    this.clipboard.addEventListener('mouseenter', () => {
      const tooltips = Array.from(document.getElementsByClassName('tooltip'));
      tooltips.forEach(tooltip => tooltip.classList.remove('ng-tooltip-show'));
      this.createTooltip();
    });
    this.clipboard.addEventListener('mouseleave', () => {
      this.renderer.removeClass(this.tooltip, 'tooltip');
      this.renderer.removeClass(this.tooltip, 'ng-tooltip-show');
    });
    this.clipboard.addEventListener('click', () => {
      this.createEventListener();
    });
  }

  createTooltip() {
    this.tooltip = this.renderer.createElement('span');
    this.renderer.addClass(this.tooltip, 'tooltip');
    this.renderer.addClass(this.tooltip, 'ng-tooltip-show');
    this.renderer.addClass(this.tooltip, 'ng-tooltip');
    
    const text = this.renderer.createText('Copy to clipboard')
    this.renderer.appendChild(this.tooltip, text);

    this.tooltip.setAttribute('container', 'body');
    this.renderer.setStyle(this.tooltip, 'position', 'absolute');

    const hostPos = this.cell.nativeElement.getBoundingClientRect();
    const tooltipPos = this.tooltip.getBoundingClientRect();


    const left = (hostPos.width - tooltipPos.width) / 4;

    this.renderer.setStyle(this.tooltip, 'left', left  + 'px');
    this.renderer.setStyle(this.tooltip, 'width', '150px');
    this.renderer.appendChild(this.clipboard, this.tooltip);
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
    this.renderer.setProperty(this.tooltip, 'textContent', 'Copied!');
  }
}