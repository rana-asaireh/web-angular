import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { EvaluationFormLayoutPreviewComponent } from './evaluation-form-layout-preview/evaluation-form-layout-preview.component';
import { Router } from '@angular/router';

@Component({
	selector: 'hyr-evaluation-form-layout-editor',
	templateUrl: './evaluation-form-layout-editor.component.html',
	styleUrls: ['./evaluation-form-layout-editor.component.scss'],
})
export class EvaluationFormLayoutEditorComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	layoutVariables = ['${logo}', '${company_name}', '${content}'];
	editorContent = '';
	editMode = false;
	name: InputBase<string> = new TextBox({
		key: 'name',
		label: 'settings.theme.name_of_layout',
		placeholder: 'settings.theme.name_of_layout',
		validation: {
			required: true,
		},
	});

	constructor(
		private inputsGenerator: InputsGeneratorService,
		private location: Location,
		private modalService: NgbModal,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.formGroup.addControl('name', this.inputsGenerator.generateFormControl(this.name));
		this.editMode = this.router.url.includes('update');
	}

	editorInputChanged(editorContent: string): void {
		this.editorContent = editorContent;
	}

	goBack(): void {
		this.location.back();
	}

	preview(): void {
		const modal = this.modalService.open(EvaluationFormLayoutPreviewComponent, { size: 'xl' });
		modal.componentInstance.content = this.editorContent;
		modal.result
			.then(
				() => {},
				() => {},
			)
			.catch(() => {})
			.finally();
	}
}
