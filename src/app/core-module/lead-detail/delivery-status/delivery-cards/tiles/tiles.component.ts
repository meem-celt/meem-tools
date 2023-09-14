import { Component, Input } from '@angular/core';
import { ErrorHandlingService } from 'src/app/_services/error-handling.service';

@Component({
  selector: 'app-tiles',
  templateUrl: './tiles.component.html',
  styleUrls: ['./tiles.component.scss']
})
export class TilesComponent {
  @Input() goalPushComponent;
  @Input() context;
  @Input() data;

  constructor(private errorsHandling: ErrorHandlingService) {}

  openErrorState() {
    this.errorsHandling.open();
  }

  getStateBorder(object: any) {
    if (object.state === 'at_risk') {
      return 'solid 1px #ff5252';
    }

    if (object.state === 'on_track') {
      return 'solid 1px #1f2232';
    }

    if (object.state === 'over_performing') {
      return 'solid 1px #ffd740';
    }
  }
}
