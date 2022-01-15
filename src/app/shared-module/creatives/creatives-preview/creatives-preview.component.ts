import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'creatives-preview',
  templateUrl: './creatives-preview.component.html',
  styleUrls: ['./creatives-preview.component.scss']
})
export class CreativesPreviewComponent {

  @Input() type = '';
  @Input() formFields = [];
  @Input() form;
  @Input() file;

  constructor(private service: ApiService) {
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.file && changes.file.currentValue && changes.file.currentValue.type === 'file') {
      this.getImageDimensions(changes.file.currentValue.file);
    }
  }

  ngOnInit() {
    if (this.form) {
      this.form.get('vp_creative').valueChanges.subscribe(val => {
        if (val) {
          this.handleCreativeSelect(val);
        }
      });
    }
  }

  checkIfImage(filename) {
    if(filename) {
      if (!filename.match(/.(jpg|jpeg|png|gif)$/i)) {
        return false;
      } else {
        return true;
      }
    }
  }

  resetPreview() {
    this.file = null;
  }

  showPreview(url) {
    window.open(url, '_blank');
  }

  getImageDimensions(file) {
    if (this.checkIfImage(file.name)) {
      let img = new Image();
      img.src = window.URL.createObjectURL(file);
      img.onload = () => {
        this.file['imgDimensions'] = img.naturalWidth + 'x' + img.naturalHeight;
      }
    } 
  }

  handleCreativeSelect(creativeId) {
    this.service.getVPCreative(creativeId).subscribe(result => {
      this.form.controls['type'].setValue('Standard');
      this.file = {'creativeFile': result['asset_url'], 'type': 'standard', 'id': result['id']};
    })
  }

  handleFileUpload(file) {
    // Add the file to the existing files array
    this.form.controls['type'].setValue('Standard');
    this.file = {'file': file, 'type': 'standard'};
  }

  handleLinkClick(type) {
    switch (type) {
      case 'link':
        this.form.controls['type'].setValue('Third-Party Ad');
        this.file['type'] = 'link';
        break;
      case 'standard':
        this.form.controls['type'].setValue('Standard');
        this.file['type'] = 'standard';
        break;
    }
  }
}