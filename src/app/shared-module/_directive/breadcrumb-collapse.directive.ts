import { Directive, Input, ElementRef, Renderer, OnInit, ViewChild, Renderer2, HostListener } from '@angular/core';

@Directive({
  selector: '[breadcrumbCollapse]'
})
export class BreadcrumbCollapseDirective {
  @Input() breadcrumbCollapse: string;
  @Input() collapsible: boolean;
  tooltip: HTMLElement;
  offset = 10;
  text:string;
  truncatedText:string;
  delay:number;

  constructor(private cell: ElementRef, private renderer: Renderer2) {
  }
  ngAfterViewInit() {
    const parentWidth = this.cell.nativeElement.offsetWidth;
    let fontSize = window.getComputedStyle(this.cell.nativeElement, null).getPropertyValue('font-size');     
    this.text = this.cell.nativeElement.innerText;
    let textLength = this.text.toString().length;
    let element = document.createElement('canvas');
    let context = element.getContext("2d");
    context.font = `${fontSize} sans-serif`;
    let wordLength = context.measureText(this.text).width;

    if (wordLength > parentWidth) {
      let finallength = Math.round((this.cell.nativeElement.innerText.length / wordLength) * parentWidth);

      // If there are more than 3 breadcrumbs shown, collapsible will be passed and the label will be replaced with ellipses.
      if (this.collapsible) {
          this.truncatedText = '... / '
      } else {
        this.truncatedText = this.text.toString().substring(0, finallength - 8) + '...' + this.text.toString().substring(textLength - 3, textLength);
      }
      this.renderer.setProperty(this.cell.nativeElement, 'innerText', this.truncatedText);
      this.renderer.setStyle(this.cell.nativeElement, 'white-space', 'nowrap');
    }
  }

  @HostListener('mouseenter') onMouseEnter() {
    if (!this.tooltip && this.truncatedText) { this.show(); }
  }

  @HostListener('mouseleave') onMouseLeave() {
    if (this.tooltip) { this.hide(); }
  }

  @HostListener('click') onClick() {
    if (this.tooltip) { this.hide(); }
  }

  show() {
    this.create();
    this.setPosition();
    this.renderer.addClass(this.tooltip, 'tooltip');
    this.renderer.addClass(this.tooltip, 'ng-tooltip-show');
  }

  hide() {
    this.renderer.removeClass(this.tooltip, 'ng-tooltip-show');
    window.setTimeout(() => {
      this.renderer.removeChild(document.body, this.tooltip);
      this.tooltip = null;
    }, this.delay);
  }

  create() {
    this.tooltip = this.renderer.createElement('span');

    let nodeText = this.text;
    if (nodeText.charAt(nodeText.length -1) === '/') {
        nodeText = nodeText.substring(0, nodeText.length - 1);
    }

    this.renderer.appendChild(
      this.tooltip,
      this.renderer.createText(nodeText) // textNode
    );
    this.renderer.appendChild(document.body, this.tooltip);
    this.renderer.addClass(this.tooltip, 'ng-tooltip');
    this.renderer.addClass(this.tooltip, `ng-tooltip-top`);

  }

  setPosition() {
    let paddingTop = 0;
    const hostPos = this.cell.nativeElement.getBoundingClientRect();
    const tooltipPos = this.tooltip.getBoundingClientRect();
    const scrollPos = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
    let style = getComputedStyle(this.cell.nativeElement);
    if (style.paddingTop) {
      paddingTop = parseInt(style.paddingTop.split('p')[0]);
    }
    let top = hostPos.top - tooltipPos.height - this.offset;
    let left = hostPos.left + (hostPos.width - tooltipPos.width) / 2;
    this.renderer.setStyle(this.tooltip, 'top', `${top + scrollPos + paddingTop}px`);
    this.renderer.setStyle(this.tooltip, 'left', `${left}px`);
  }
}
