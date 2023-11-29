import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-voiro-object-status',
  templateUrl: './voiro-object-status.component.html',
  styleUrls: ['./voiro-object-status.component.scss'],
  host: {
    class: 'w-100'
  }
})
export class VoiroObjectStatusComponent {
  @Input() states_dict: any;
  @Input() darkMode = false;

  getColor(color) {
    if (this.darkMode) {
      return "#D8D8D8";
    } else {
      if (color && color != "") {
        return color;
      } else {
        return "#2f325a";
      }
    }
  }
}
