import { Directive, ElementRef, OnInit, OnDestroy, Renderer2, Output, EventEmitter } from '@angular/core';

@Directive({
    selector: '[backdrop]'
})
export class BackdropDirective implements OnInit, OnDestroy {
    @Output() clickBackDrop: EventEmitter<boolean> = new EventEmitter();
    newElement: any;
    
    constructor(private _elementRef: ElementRef,
        private renderer: Renderer2) { }

    ngOnInit() {
        this.newElement = this.renderer.createElement('div');
        this.renderer.addClass(this.newElement, 'backdrop');
        this.renderer.listen(this.newElement, 'click', (event) => {
            this.clickBackDrop.emit(true);
        });
        this.renderer.appendChild(this.renderer.parentNode(this._elementRef.nativeElement), this.newElement);
        this.renderer.addClass(this._elementRef.nativeElement, 'pane-container');
        this.renderer.addClass(document.body, 'modal-open');
        this.renderer.setStyle(document.body, 'width', 'calc(100% - 6px)')
        this.renderer.removeClass(document.body, 'overflow-y-scroll');
    }

    ngOnDestroy() {
        this.renderer.removeChild(this.renderer.parentNode(this._elementRef.nativeElement), this.newElement);
        this.renderer.removeClass(document.body, 'modal-open');
        this.renderer.setStyle(document.body, 'width', '100%')
        this.renderer.addClass(document.body, 'overflow-y-scroll');
    }
}
