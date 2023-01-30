import { Component, ViewChild, OnInit, Input, Output, EventEmitter, ChangeDetectorRef } from '@angular/core';
import { ApiService } from '../../../../_services/api.service';
import { UntypedFormGroup } from '@angular/forms';
import { ITreeOptions, TreeComponent, ITreeState } from '@circlon/angular-tree-component';
import { TexthighlightPipe } from 'src/app/_pipes/highlight/texthighlight.pipe';

@Component({
  selector: 'app-content-tree',
  templateUrl: './content-tree.component.html',
  styleUrls: ['./content-tree.component.scss']
})
export class ContentTreeComponent implements OnInit {

  level = 0;
  parent = 0;
  search: boolean = false;
  selectedTreeList = [];
  deselectedTreeList = [];
  treeState: ITreeState;

  @Input() searchString: string;
  @Input() clearAll: boolean;
  @Input() form: UntypedFormGroup;
  @Input() tab: string;
  @ViewChild(`tree`, { static: false }) treeComponent: TreeComponent

  constructor(
    private service: ApiService,
    private highlight: TexthighlightPipe,
    private cdr: ChangeDetectorRef
  ) { }

  nodes;
  options: ITreeOptions = {
    useCheckbox: true,
    hasChildrenField: 'has_children',
    getChildren: (node) => {
      return this.getChildNodes(node.data.level + 1, node.data.id);
    },
  };

  ngOnInit(): void {
    this.getNodes();
  }

  ngOnChanges(changes) {
    if (changes && changes.clearAll && changes.clearAll.currentValue !== changes.clearAll.previousValue && changes.clearAll.previousValue !== undefined) {
      this.treeState = {
        ...this.treeState,
        expandedNodeIds: {},
        selectedLeafNodeIds: {}
      };
      this.form.controls[this.tab.toLowerCase()].setValue([]);
    }
    if (changes && changes.searchString) {
      if (changes.searchString.currentValue.length > 0) {
        this.getNodesWithSearch(this.searchString)
      } else {
        this.getNodes();
      }
    }
  }

  getInnerHTML(data, index) {
    var elmnt = document.getElementById("data-search-" + index);
    data.name = data.journeyPathString ? data.journeyPathString : data.name;
    return this.highlight.transform(data, this.searchString, elmnt.offsetWidth, false);
  }

  getNodesWithSearch(search) {
    this.search = true;
    let params = `?search=${search}&noPagination=true&ordering=level&`;
    this.service.getVPShareElements(params).then(cards => {
      this.nodes = cards;
    })
  }

  onNodeDeselect(event) {
    this.deselectedTreeList = Object.entries(event.treeModel.selectedLeafNodeIds)
    .filter(([key, value]) => {
      return (value === false);
    })
    .map((id) => {
      let node = event.treeModel.getNodeById(id[0]);
      if (node) {
        return node.data.id;
      } else {
        return {}
      }
    });

    // Remove values and set to form
    let formValue = this.form.controls[this.tab.toLowerCase()].value;
    formValue = formValue.filter(item => !this.deselectedTreeList.includes(item.id));

    let allNodes = formValue.map(item => item.id);
    let parentNodeIds = formValue.map(item => item.parent);
    let commonParentNodeIds = allNodes.filter(item => parentNodeIds.includes(item));
  
    formValue = formValue.filter(item => !commonParentNodeIds.includes(item.id));

    this.form.controls[this.tab.toLowerCase()].setValue(formValue);
  }

  onNodeSelect(event) {
    this.selectedTreeList = Object.entries(event.treeModel.selectedLeafNodeIds)
    .filter(([key, value]) => {
      return (value === true);
    })
    .map((id) => {
      let node = event.treeModel.getNodeById(id[0]);
      if (node) {
        return node.data;
      } else {
        return {}
      }
    });

    // Remove values and set to form
    let formValue = this.selectedTreeList;

    let allNodes = formValue.map(item => item.id);
    let parentNodeIds = formValue.map(item => item.parent);
    let commonParentNodeIds = allNodes.filter(item => parentNodeIds.includes(item));
  
    formValue = formValue.filter(item => !commonParentNodeIds.includes(item.id));

    this.form.controls[this.tab.toLowerCase()].setValue(formValue);
  }

  setSelectedNodes() {
    let val = {};
    let expandedNodeIds = {}
    if (this.form.controls[this.tab.toLowerCase()] && this.form.controls[this.tab.toLowerCase()].value) {
      this.form.controls[this.tab.toLowerCase()].value.forEach(node => {
        val[node.id] = true;
        node['journey_list'].forEach(item => {
          expandedNodeIds[item] = true;
        })
      })
    }

    this.treeState = {
      ...this.treeState,
      expandedNodeIds,
      selectedLeafNodeIds: val
    }
  }

  getNodes() {
    this.search = false;
    let params = `?noPagination=true&ordering=level&level=0&`;
    this.service.getVPShareElements(params).then(cards => {
      this.nodes = cards;
      this.nodes = this.nodes.filter(node => !node.isHidden);
      this.cdr.detectChanges();
    });
    this.setSelectedNodes();
  }

  getChildNodes(level, id) {
    this.search = false;
    let params = `?noPagination=true&ordering=level&level=${level}${id === 0 ? '' : `&parent=${id}`}`;
    return this.service.getVPShareElements(params).then(cards => {
      setTimeout(() => {
        this.cdr.detectChanges();
      }, 150);
      return cards;
    })
  }
}