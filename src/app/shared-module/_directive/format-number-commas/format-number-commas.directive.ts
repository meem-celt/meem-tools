import { Directive, ElementRef, HostListener, Input, OnChanges, SimpleChanges } from '@angular/core';
import { FormatNumberCommasPipe } from 'src/app/_pipes/formatNumberCommas/format-number-commas.pipe';

@Directive({
  selector: '[formatNumberCommas]',
})
export class FormatNumberCommasDirective implements OnChanges {
  @Input() formatNumberCommas: any;
  @Input() commaConfig: any;
  isFocused = false;

  constructor(public elementRef: ElementRef, public formatNumberCommasPipe: FormatNumberCommasPipe) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes?.formatNumberCommas?.currentValue && !this.isFocused) {
      this.elementRef.nativeElement.value = this.setCommaInNumber(this.elementRef.nativeElement.value)
    }
  }

  @HostListener('focusout', ['$event']) onFocusout($event) {
    this.isFocused = false;
    this.elementRef.nativeElement.value = this.setCommaInNumber(this.elementRef.nativeElement.value);
  }

  @HostListener('focus', ['$event']) onFocus($event) {
    this.isFocused = true;
    this.elementRef.nativeElement.value = this.getCommaRemovedNumber(this.elementRef.nativeElement.value);
  }

  @HostListener('keypress', ['$event']) onkeyPress($event) {
    if (['number', 'revenue'].includes(this.commaConfig?.type)) {
      const regex = new RegExp(/[-+.0-9]/);
      if (!regex.test($event?.key)) {
        $event.preventDefault();
      }
    }
  }

  setCommaInNumber(value): string {
    if (['number', 'revenue'].includes(this.commaConfig?.type) && !this.commaConfig?.disableCommaSeparation) {
      return this.formatNumberCommasPipe.transform(this.getCommaRemovedNumber(value), { 'type': this.commaConfig?.type, noDecimals: this.commaConfig?.type === 'number', 'numberLocale' : this.commaConfig?.numberLocale ?? 'en-IN' });
    }
    return value;
  }

  getCommaRemovedNumber(value): string {
    if (['number', 'revenue'].includes(this.commaConfig?.type) && !this.commaConfig?.disableCommaSeparation) {
      return value.replace(/,/g, "");
    }
    return value;
  }
}
