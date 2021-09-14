import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TextBox } from '@shared/components/form-inputs/components/text-box/text-box';
import { InputBase } from '@shared/components/form-inputs/input-base';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
// import { ModalComponent } from '@shared/components/modal/modal.component';
import { ThemeService } from '../../theme.service';
import { apiPaths } from '@shared/api-paths';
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
	logoFullPath: any;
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
		private themeService: ThemeService,
		private router: Router,
	) {}

	ngOnInit(): void {
		this.formGroup.addControl('name', this.inputsGenerator.generateFormControl(this.name));
		this.themeService.themeObservable$.subscribe(theme => {
			if (theme && theme.logo) {
				this.logoFullPath = apiPaths.files.getFile.replace('{file_key}', theme.logo);
			}
		});
		this.editMode = this.router.url.includes('update');
	}

	editorInputChanged(editorContent: string): void {
		this.editorContent = editorContent;
	}

	goBack(): void {
		this.location.back();
	}

	generateTemplate(editorContent: string): string {
		return ` <!doctype html>
        <html lang="en">
        <head>
            <meta  http-equiv="Content-Type" content="text/html;charset=UTF-8">
            <style>
            body {
                font-family: 'Helvetica Neue', 'Helvetica', Helvetica, Arial, sans-serif;
                margin: 5px;
            }
            p {
            text-align: left;
            }
            tbody {
                display: block;
            }
            th {
                text-align: left;
                font-size: 14px;
            }
            th, td {
                border: 1px solid #f4f7fc;
                padding: 12px 5px 4px;
                font-weight: normal;
                text-align: left;
                height: 43px;
            }
            img {
                max-width: 100%;
            }
            .image-style-align-right{
                float: right;
            }
            .image-style-align-left {
                float: left;
            }
            .table-header {
                font-weight: bold;
            }
            .layout-container {
                padding:5px;
                figure {
                  margin: auto;
                }
            }
            </style>
        </head>
        <body>
            <div class="layout-container">
            ${editorContent
				.replace(/\$\{logo\}/g, `<img src="${this.logoFullPath}"/>`)
				.replace(/\$\{company_name\}/g, 'company')
				.replace(/\$\{content\}/g, 'content')}
            </div>
        </body>
        </html>`;
	}

	preview(): void {
		const modal = this.modalService.open(EvaluationFormLayoutPreviewComponent, { size: 'xl' });
		modal.componentInstance.content = this.editorContent; // this.generateTemplate(this.editorContent);
		modal.result
			.then(
				() => {},
				() => {},
			)
			.catch(() => {})
			.finally();
	}
}
