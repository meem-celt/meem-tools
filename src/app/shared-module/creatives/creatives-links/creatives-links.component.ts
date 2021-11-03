import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import * as _ from 'underscore';

@Component({
  selector: 'creatives-links',
  templateUrl: './creatives-links.component.html',
  styleUrls: ['./creatives-links.component.scss']
})
export class CreativesLinksComponent implements OnInit {

  @Output() public createNewBlock = new EventEmitter<any>();

  constructor() {
    this.handleLinkClick = _.debounce(this.handleLinkClick, 500);
    this.handleFileUpload = _.debounce(this.handleFileUpload, 500);
  }

  ngOnInit(): void {
  }

  handleLinkClick(type) {
    this.createNewBlock.emit(type);
  }

  handleFileUpload(file) {
    this.createNewBlock.emit(file);
  }
}