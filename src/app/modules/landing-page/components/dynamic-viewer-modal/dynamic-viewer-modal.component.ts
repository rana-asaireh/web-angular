import { Component, Input } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-dynamic-viewer-modal',
	templateUrl: './dynamic-viewer-modal.component.html',
	styleUrls: ['./dynamic-viewer-modal.component.scss'],
})
export class DynamicViewerModalComponent {
	constructor(public modalService: NgbActiveModal) {}

	@Input() modalSchema!: ModalWrapper;
	@Input() Html = '';
}
