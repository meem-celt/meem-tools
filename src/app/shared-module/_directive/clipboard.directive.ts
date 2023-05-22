import { Directive, Input, ElementRef, HostListener, Renderer2 } from "@angular/core";

@Directive({ selector: '[clipboard]' })
export class ClipboardDirective {

  constructor(private cell: ElementRef, private renderer: Renderer2) { }

  clipboard: HTMLElement;
  tooltip: HTMLElement;

  @Input("clipboard") payload: string;
  @Input() darkMode: boolean = true;

  @HostListener('mouseenter') onMouseEnter() {
    if (!this.clipboard) { this.show(); }
  }

  @HostListener('mouseleave') onMouseLeave() {
    if (this.clipboard) {
      this.hide();
      this.setWidth('remove');
    }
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
    this.renderer.addClass(this.clipboard, 'ms-2');
    this.renderer.addClass(this.clipboard, 'cursor');
    this.renderer.addClass(this.clipboard, 'icon3-clipboard');
    this.renderer.addClass(this.clipboard, 'cg-color');
    this.renderer.addClass(this.clipboard, 'position-relative');
    this.setWidth('add');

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
    this.renderer.addClass(this.tooltip, 'ng-tooltip-bottom');
    this.renderer.addClass(this.tooltip, 'text-nowrap');

    this.renderer.appendChild(
      this.tooltip,
      this.renderer.createText('Copy to clipboard')
    );

    this.tooltip.setAttribute('container', 'body');
    this.renderer.setStyle(this.tooltip, 'position', 'absolute');

    const childPos = this.clipboard.offsetLeft;

    // Subtracting 50px to center the tooltip.
    this.renderer.setStyle(this.tooltip, 'left', '-53px');
    this.renderer.setStyle(this.tooltip, 'top', '200%');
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
    this.renderer.removeClass(this.clipboard, 'cg-color');

    // Set post-copy color.
    if (this.darkMode) {
      this.renderer.addClass(this.clipboard, 'w-color');
    } else {
      this.renderer.addClass(this.clipboard, 'pb-color');
    }
    this.renderer.setProperty(this.tooltip, 'textContent', 'Copied!');

    const childPos = this.clipboard.offsetLeft;
    this.renderer.setStyle(this.tooltip, 'left',  '-53px');
  }

  setWidth(mode) {
    // add or remove 26px of extra width for clipboard icon
    let targetStyle = window.getComputedStyle(this.cell.nativeElement, null);
    const targetWidth = parseInt(targetStyle.getPropertyValue("width").split('p')[0]);
    if (!isNaN(targetWidth)) {
      this.cell.nativeElement.setAttribute('style', 'min-width:' + (mode === 'add' ? targetWidth + 26 : targetWidth - 26) + 'px');
    }
  }
}
