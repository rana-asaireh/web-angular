import { TranslateService } from '@ngx-translate/core';
import { Component, ContentChild, Input, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ModalWrapper } from '@shared/models/modal-wrapper.model';

@Component({
	selector: 'hyr-show-more-modal',
	templateUrl: './user-modal.component.html',
	styleUrls: ['./user-modal.component.scss'],
})
export class ShowMoreModalComponent implements OnInit {
	@Input() title!: string;
	@Input() itemsLength!: number;
	@ViewChild('modal') modal: any;
	@ContentChild('itemsContentTemplateRef') itemsContentTemplateRef!: TemplateRef<any>;
	@ContentChild('modalContentTemplateRef') modalContentTemplateRef!: TemplateRef<any>;

	constructor(public modalService: NgbModal, public translateService: TranslateService) {}

	modalSchema!: ModalWrapper;

	ngOnInit(): void {
		this.modalSchema = {
			title: this.title,
			isSubmitButtonShown: false,
		};
	}

	showMoreClicked(): void {
		this.modalService.open(this.modal, { centered: true });
	}

	closeModalClicked(): void {
		this.modalService.dismissAll();
	}
}
