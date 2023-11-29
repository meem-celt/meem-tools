import { Directive, Input, ElementRef, Renderer2, HostListener, OnChanges, SimpleChanges } from '@angular/core';

@Directive({
    selector: '[tooltip]'
})
export class TooltipDirective implements OnChanges {
    @Input() tooltip: string;
    @Input() placement: string;
    tooltipElement: HTMLElement;
    id: number;

    constructor(private cell: ElementRef, private renderer: Renderer2) { }

    @HostListener('mouseenter') onMouseEnter() {
        if (!this.tooltipElement) { this.show(); }
    }

    @HostListener('mouseleave') onMouseLeave() {
        if (this.tooltipElement) { this.hide(); }
    }

    @HostListener('click') onClick() {
        if (this.tooltipElement) { this.hide(); }
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (changes.tooltip.currentValue && this.tooltipElement) {
            this.renderer.setProperty(this.tooltipElement, 'innerHTML', this.tooltip);
        }
    }

    scrollEvent(event: any) {
        if (event && this.tooltipElement) { this.hide(); }
    }

    show() {
        if (this.tooltip) {
            this.create();
        }
        this.setPosition();
        this.renderer.addClass(this.tooltipElement, 'tooltip');
        this.renderer.addClass(this.tooltipElement, 'ng-tooltip-show');
    }

    hide() {
        this.renderer.removeClass(this.tooltipElement, 'ng-tooltip-show');
        if (document.body && this.tooltipElement) {
            this.renderer.removeChild(document.body, document.getElementById(this.id.toString()));
            this.tooltipElement = null;
        }
        window.removeEventListener('scroll', this.scrollEvent, true);
    }

    create() {
        window.addEventListener('scroll', this.scrollEvent, true);
        this.tooltipElement = this.renderer.createElement('span');
        this.id = new Date().getTime();
        this.renderer.setProperty(this.tooltipElement, 'id', this.id);
        this.renderer.setProperty(this.tooltipElement, 'innerHTML', this.tooltip);
        this.renderer.appendChild(document.body, this.tooltipElement);
        this.renderer.addClass(this.tooltipElement, 'ng-tooltip');
    }

    setPosition() {
        let paddingTop = 0;
        const hostPos = this.cell.nativeElement.getBoundingClientRect(); const tooltipPos = this.tooltipElement.getBoundingClientRect();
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
        let topForRightTooltip = hostPos.top - offset + scrollPos + paddingTop + parseInt(style.height)/2;
        let leftForRightTooltip = hostPos.left + parseInt(style.width);

        //left position
        let topForLeftTooltip = hostPos.top - offset + scrollPos + paddingTop;
        let leftForLeftTooltip = hostPos.left + (hostPos.width - tooltipPos.width) - parseInt(style.width);
        if (this.placement) {
            switch (this.placement) {
                case ('top'):
                    this.setTooltip(topForTopTooltip, leftForTopTooltip, `ng-tooltip-top`);
                    break;
                case ('bottom'):
                    this.setTooltip(topForBottomTooltip, leftForBottomTooltip, `ng-tooltip-bottom`);
                    break;
                case ('right'):
                    this.setTooltip(topForRightTooltip, leftForRightTooltip + 5, `ng-tooltip-left`);
                    break;
                case ('left'):
                    this.setTooltip(topForLeftTooltip + 3, leftForLeftTooltip - 10, `ng-tooltip-right`);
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

    setTooltip(top, left, tooltipClass) {
        this.renderer.setStyle(this.tooltipElement, 'top', `${top}px`);
        this.renderer.setStyle(this.tooltipElement, 'left', `${left}px`);
        this.renderer.addClass(this.tooltipElement, tooltipClass);
    }
}
