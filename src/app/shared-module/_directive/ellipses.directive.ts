import { Directive, Input, ElementRef, Renderer2, HostListener, AfterViewInit, OnChanges, SimpleChanges } from '@angular/core';

@Directive({
  selector: '[appEllipses]'
})
export class EllipsesDirective implements AfterViewInit, OnChanges {
  @Input() appEllipses: string;
  @Input() placement: string;
  @Input() hideTooltip = false;
  @Input() recheck = false;
  @Input() isArray = false;
  showTooltip: boolean = true;
  tooltip: HTMLElement;
  text: string;
  initialLoad = true;
  parentWidth: number;
  counter = 0;

  constructor(private cell: ElementRef, private renderer: Renderer2) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes?.appEllipses?.currentValue) {
      this.text = changes.appEllipses.currentValue;
      if (!this.initialLoad) {
        this.calculate();
      }
    }
    if (changes?.recheck?.currentValue && !this.initialLoad) {
      setTimeout(() => {
        this.calculate();
      }, 300)
    }
  }

  ngAfterViewInit() {
    setTimeout(() => {
      this.text = this.cell.nativeElement.innerText;
      this.calculate();
      this.initialLoad = false;
    }, 100);
  }

  calculate() {
    this.counter++;
    if (window.getComputedStyle(this.cell.nativeElement, null).getPropertyValue('max-width')?.includes('px')) {
      this.parentWidth = parseInt(window.getComputedStyle(this.cell.nativeElement, null).getPropertyValue('max-width').replace('px', ''));
    } else {
      if ((!this.parentWidth && this.parentWidth !=0) || this.parentWidth != this.cell.nativeElement.offsetWidth) {
        this.parentWidth = this.cell.nativeElement.offsetWidth;
        setTimeout(() => {
          this.calculate();
        }, 100);
        return;
      } else {
        this.parentWidth = this.cell.nativeElement.offsetWidth;
      }
    }

    if (this.parentWidth !== 0) {
      let fontSize = window.getComputedStyle(this.cell.nativeElement, null).getPropertyValue('font-size');
      let textLength = this.text.toString().length;
      let element = document.createElement('canvas');
      let context = element.getContext('2d');
      context.font = `${fontSize} sans-serif`;
      let wordLength = context.measureText(this.text).width;

      if (wordLength >= this.parentWidth) {
        this.showTooltip = true;
        let truncatedText: string;
        if (this.isArray) {
          let textArray = this.text.split(',');
          if (textArray.length > 2) {
            truncatedText = `${textArray[0]} + ${textArray.length - 1} others`;
          } else if (textArray.length === 2) {
            truncatedText = `${textArray[0]} + 1 other`;
          } else if (textArray.length === 1) {
            truncatedText = `${textArray[0]}`;
          } else if (textArray.length === 0) {
            truncatedText = '-';
          }
        } else {
          let finallength = Math.round((this.text.length / wordLength) * this.parentWidth);
          truncatedText = this.text.toString().substring(0, finallength - 8) + '...' + this.text.toString().substring(textLength - 3, textLength);
        }
        this.renderer.setProperty(this.cell.nativeElement, 'innerText', truncatedText);
        this.renderer.setStyle(this.cell.nativeElement, 'white-space', 'nowrap');
      } else {
        this.showTooltip = false;
        if (this.text) {
          this.renderer.setProperty(this.cell.nativeElement, 'innerText', this.text);
        }
      }
      if (this.tooltip) { 
        this.hide(); 
      }
    }
  }

  @HostListener('mouseenter') onMouseEnter() {
    if (!this.tooltip && this.showTooltip && !this.hideTooltip) { this.show(); }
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
    if(document.body && this.tooltip) {
      this.renderer.removeChild(document.body, this.tooltip);
      this.tooltip = null;
    }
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
    let offset = 10;

    //topPosition
    let topForTopTooltip = hostPos.top - tooltipPos.height - offset + scrollPos + paddingTop; 
    let leftForTopTooltip = hostPos.left + (hostPos.width - tooltipPos.width) / 2;

    // bottom position    
    let topForBottomTooltip = hostPos.top + scrollPos + paddingTop + parseInt(style.height);
    let leftForBottomTooltip = hostPos.left + (hostPos.width - tooltipPos.width) / 2;

    // right position
    let topForRightTooltip = hostPos.top - offset + scrollPos + paddingTop;
    let leftForRightTooltip = hostPos.left + parseInt(style.width);

    //left position
    let topForLeftTooltip = hostPos.top - offset + scrollPos + paddingTop;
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
