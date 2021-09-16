import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';

@Component({
  selector: 'creatives-footer',
  templateUrl: './creatives-footer.component.html',
  styleUrls: ['./creatives-footer.component.scss']
})
export class CreativesFooterComponent implements OnInit {

  @Input() form;

  @Output() public submit = new EventEmitter<boolean>()
  @Output() public close = new EventEmitter<boolean>();

  constructor() { }

  ngOnInit(): void {
  }

  closeModal() {
    this.close.emit(true);
  }

  submitData() {
    this.submit.emit(true);
  }
}