import {BehaviorSubject} from "rxjs"

export class DataShareService {
    private toggleAdd = new BehaviorSubject<boolean>(false);

    toggleAddState(myChange) {
        this.toggleAdd.next(myChange);
    }

    gettoggleAddState() {
        return this.toggleAdd.asObservable();
    }
}