import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { InputBuilderModalComponent } from '@shared/components/input-builder/input-builder-modal/input-builder-modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
	selector: 'hyr-form-builder-step-template',
	templateUrl: './form-builder-step-template.component.html',
	styleUrls: ['./form-builder-step-template.component.scss'],
})
export class FormBuilderStepTemplateComponent implements OnInit {
	// TODO:: give a type
	@Input() templateSections: any;
	@Input() activeStepNumber = 1;
	@Output() itemMoved = new EventEmitter<any>();
	@Output() itemDroppedInMainFormTemplate = new EventEmitter<any>();
	@Output() itemDroppedInFormTemplateSection = new EventEmitter<any>();
	showEditItems = false;

	constructor(public modalService: NgbModal) {}

	ngOnInit(): void {}

	showInputConfigModal(): void {
		const inputConfigModalReference = this.modalService.open(InputBuilderModalComponent, {
			size: 'lg',
			centered: true,
			backdrop: 'static',
		});

		inputConfigModalReference.componentInstance.showValidations = true;
	}

	showSectionConfigModal(): void {
		const sectionConfigModalReference = this.modalService.open(InputBuilderModalComponent, {
			size: 'lg',
			centered: true,
			backdrop: 'static',
		});
	}
}
