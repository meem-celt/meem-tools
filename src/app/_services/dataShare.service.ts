import {BehaviorSubject} from "rxjs"

export class DataShareService {
    private toggleAdd = new BehaviorSubject<{}>({'isOpened': false, 'activeURL': ''});
    private toggleEditPencilTopHeader = new BehaviorSubject<boolean>(false);

    toggleAddState(state) {
        this.toggleAdd.next(state);
    }

    gettoggleAddState() {
        return this.toggleAdd.asObservable();
    }

    toggleEditPencilTopHeaderState(state) {
        this.toggleEditPencilTopHeader.next(state);
    }

    getToggleEditPencilTopHeaderState() {
        return this.toggleEditPencilTopHeader.asObservable();
    }
}
