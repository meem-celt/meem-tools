import { Directive, Input, ElementRef, Renderer2, HostListener, AfterViewInit, OnChanges, SimpleChanges } from '@angular/core';

@Directive({
  selector: '[appEllipses]'
})
export class EllipsesDirective implements AfterViewInit, OnChanges {
  @Input() appEllipses: string;
  @Input() placement: string;
  tooltip: HTMLElement;
  offset = 10;
  text: string;
  truncatedText: string;
  delay: number;
  showTooltip: boolean;

  constructor(private cell: ElementRef, private renderer: Renderer2) {
    this.truncatedText = this.cell.nativeElement.innerText;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes?.appEllipses?.currentValue) {
      this.truncatedText = changes.appEllipses.currentValue;
      this.calculate();
    }
  }

  ngAfterViewInit() {
    setTimeout(() => {
      this.calculate();
    }, 50);
  }

  calculate() {
    const parentWidth = this.cell.nativeElement.offsetWidth;

    if (parentWidth !== 0) {
      let fontSize = window.getComputedStyle(this.cell.nativeElement, null).getPropertyValue('font-size');
      this.text = this.truncatedText;
      let textLength = this.text.toString().length;
      let element = document.createElement('canvas');
      let context = element.getContext("2d");
      context.font = `${fontSize} sans-serif`;
      let wordLength = context.measureText(this.text).width;

      if (wordLength >= (parentWidth + 5)) {
        this.showTooltip = true;
        let finallength = Math.round((this.truncatedText.length / wordLength) * parentWidth);
        this.truncatedText = this.text.toString().substring(0, finallength - 8) + '...' + this.text.toString().substring(textLength - 3, textLength);
        this.renderer.setProperty(this.cell.nativeElement, 'innerText', this.truncatedText);
        this.renderer.setStyle(this.cell.nativeElement, 'white-space', 'nowrap');
      } else {
        this.showTooltip = false;
        if (this.truncatedText) {
          this.renderer.setProperty(this.cell.nativeElement, 'innerText', this.truncatedText);
        }
        let targetMaxWidth = parseInt((window.getComputedStyle(this.cell.nativeElement, null).getPropertyValue("max-width")).split('p')[0]);
        if (targetMaxWidth) {
          // add extra width, if wordlength is equal or 10px lesser than max width
          if (wordLength <= (targetMaxWidth + 5) && wordLength >= (targetMaxWidth - 10)) {
            this.cell.nativeElement.setAttribute('style', 'min-width:' + (wordLength + 15) + 'px');
          }
        }
      }
    }
  }

  @HostListener('mouseenter') onMouseEnter() {
    if (!this.tooltip && this.showTooltip) { this.show(); }
  }

  @HostListener('mouseleave') onMouseLeave() {
    if (this.tooltip) { this.hide(); }
  }

  @HostListener('click') onClick() {
    if (this.tooltip) { this.hide(); }
  }

  scrollEvent = (event: any): void => {
    if(event && this.tooltip) { this.hide(); }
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
    window.removeEventListener('scroll', this.scrollEvent, true);
  }

  create() {
    window.addEventListener('scroll', this.scrollEvent, true);
    this.tooltip = this.renderer.createElement('span');
    this.renderer.appendChild(
      this.tooltip,
      this.renderer.createText(this.text) // textNode
    );
    this.renderer.appendChild(document.body, this.tooltip);
    this.renderer.addClass(this.tooltip, 'ng-tooltip');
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
    //topPosition
    let topForTopTooltip = hostPos.top - tooltipPos.height - this.offset + scrollPos + paddingTop; 
    let leftForTopTooltip = hostPos.left + (hostPos.width - tooltipPos.width) / 2 + 50;

    // bottom position    
    let topForBottomTooltip = hostPos.top + scrollPos + paddingTop + parseInt(style.height);
    let leftForBottomTooltip = hostPos.left + (hostPos.width - tooltipPos.width) / 2;

    // right position
    let topForRightTooltip = hostPos.top - this.offset + scrollPos + paddingTop;
    let leftForRightTooltip = hostPos.left + parseInt(style.width);

    //left position
    let topForLeftTooltip = hostPos.top - this.offset + scrollPos + paddingTop;
    let leftForLeftTooltip = hostPos.left + (hostPos.width - tooltipPos.width) - parseInt(style.width);
    if (this.placement) {
       switch(this.placement) {
        case('top'):
          this.setTooltip(topForTopTooltip, leftForTopTooltip, `ng-tooltip-top`);
          break;
        case('bottom'):
          this.setTooltip(topForBottomTooltip, leftForBottomTooltip, `ng-tooltip-bottom`);
          break;
        case('right'):
          this.setTooltip(topForRightTooltip, leftForRightTooltip, `ng-tooltip-left`);
          break;
        case('left'):
          this.setTooltip(topForLeftTooltip + 3, leftForLeftTooltip - 10 , `ng-tooltip-right`);
          break;
       }
    } else {
      if (topForTopTooltip > 0 && leftForTopTooltip > 0) {
        this.setTooltip(topForTopTooltip, leftForTopTooltip, `ng-tooltip-top`);
      } else if (topForBottomTooltip > 0 && leftForBottomTooltip > 0) {
        this.setTooltip(topForBottomTooltip, leftForBottomTooltip, `ng-tooltip-bottom`);
      } else if (topForLeftTooltip > 0 && leftForLeftTooltip > 0) {
        this.setTooltip(topForLeftTooltip + 3, leftForLeftTooltip - 10, `ng-tooltip-right`);
      } else if (topForRightTooltip > 0 && leftForRightTooltip > 0) {
        this.setTooltip(topForRightTooltip, leftForRightTooltip, `ng-tooltip-left`);
      }
    }
  }

  setTooltip(top,left, tooltipClass) {
    this.renderer.setStyle(this.tooltip, 'top', `${top}px`);
    this.renderer.setStyle(this.tooltip, 'left', `${left}px`);
    this.renderer.addClass(this.tooltip, tooltipClass);
  }
}