import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import * as _ from 'underscore';

@Component({
  selector: 'creatives-links',
  templateUrl: './creatives-links.component.html',
  styleUrls: ['./creatives-links.component.scss']
})
export class CreativesLinksComponent implements OnInit {

  @Output() public createNewBlock = new EventEmitter<any>();
  @Input() isCreativeRepository: boolean;
  @Input() activeFileIndex;
  @Input() files = [];
  @Input() form;
  @Input() editMode: boolean = false;

  constructor() {
    this.handleLinkClick = _.debounce(this.handleLinkClick, 500);
  }

  ngOnInit(): void {
  }

  handleLinkClick(type) {
    this.createNewBlock.emit(type);
  }

  handleFileUpload(files) {
    for(let file of files?.files) {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      
      reader.onloadend = () => {
        file['url'] = reader.result;
      }
      this.createNewBlock.emit({event: "asset", file: file});
    }
  }
}