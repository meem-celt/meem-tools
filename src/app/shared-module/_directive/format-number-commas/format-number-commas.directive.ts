import { AfterViewInit, Directive, ElementRef, HostListener, Input } from '@angular/core';
import { NgControl } from '@angular/forms';
import { FormatNumberCommasPipe } from 'src/app/_pipes/formatNumberCommas/format-number-commas.pipe';
import { debounceTime } from 'rxjs/operators';

@Directive({
  selector: '[formatNumberCommas]',
})
export class FormatNumberCommasDirective implements AfterViewInit {

  @Input() commaConfig: any;
  isFocused: boolean = false;

  constructor(
    public elementRef: ElementRef,
    public formatNumberCommas: FormatNumberCommasPipe,
    public formControl: NgControl
  ) {}

  ngAfterViewInit(): void {
    this.formControl.control.valueChanges.pipe(debounceTime(50)).subscribe(res => {
      if (res && !this.isFocused) {
        this.elementRef.nativeElement.value = this.setCommaInNumber(this.elementRef.nativeElement.value)
      }
    })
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
      const regex = new RegExp(/[-+e.0-9]/);
      if (!regex.test($event?.key)) {
        $event.preventDefault();
      }
    }
  }

  setCommaInNumber(value): string {
    if (['number', 'revenue'].includes(this.commaConfig?.type) && !this.commaConfig?.disableCommaSeparation) {
      return this.formatNumberCommas.transform(this.getCommaRemovedNumber(value), { "type": this.commaConfig?.type });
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
