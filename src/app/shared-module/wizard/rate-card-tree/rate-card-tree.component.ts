import { Component, ViewChild, OnInit } from '@angular/core';
import { ApiService } from '../../../_services/api.service';
import { KEYS, TREE_ACTIONS, IActionMapping, ITreeOptions, TreeNode } from '@circlon/angular-tree-component';
import { RateMatrixModalComponent } from '../rate-matrix-modal/rate-matrix-modal.component';


@Component({
  selector: 'app-rate-card-tree',
  templateUrl: './rate-card-tree.component.html',
  styleUrls: ['./rate-card-tree.component.scss']
})
export class RateCardTreeComponent implements OnInit {

  level = 0;
  parent = 0;
  rateCardResult = null;

  @ViewChild('rateMatrixModal', {static: false}) rateMatrixModal: RateMatrixModalComponent;
  constructor(private service: ApiService) { }

  nodes;
  options: ITreeOptions = {
    getChildren: (node) => {
      return this.getChildNodes(node.data.level + 1, node.data.id);
    },
  };


  ngOnInit(): void {
    this.getNodes();
  }

  handleRadioChange(evt, node) {
    let target = evt.target;
    if (target.checked) {
      this.service.getRateCardValues(node.id).subscribe(result => {
        this.rateCardResult = result;
        this.rateMatrixModal.openModal();
      })
    } else {
      this.rateCardResult = null;
    }
  }

  getNodes() {
    let params = `?level=0&fields=id,name,level`;
    this.service.getRateCardElements(params).then(cards => {
      this.nodes = cards;
    })
  }

  getChildNodes(level, id) {
    let params = `?level=${level}&fields=id,name,level${id === 0 ? '' : `&parent=${id}`}`;
    return this.service.getRateCardElements(params).then(cards => {
      return cards;
    })
  }
}
