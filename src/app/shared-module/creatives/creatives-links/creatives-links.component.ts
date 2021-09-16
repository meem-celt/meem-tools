import { Component, OnInit, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'creatives-links',
  templateUrl: './creatives-links.component.html',
  styleUrls: ['./creatives-links.component.scss']
})
export class CreativesLinksComponent implements OnInit {

  @Output() public createNewBlock = new EventEmitter<any>();

  constructor() { }

  ngOnInit(): void {
  }

  handleLinkClick(type) {
    this.createNewBlock.emit(type);
  }

  handleFileUpload(file) {
    this.createNewBlock.emit(file);
  }
}