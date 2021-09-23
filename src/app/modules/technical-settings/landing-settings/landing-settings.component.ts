import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { LandingService } from '../../landing-page/services/landing.service';
import { TOAST_DEFAULT_DELAY } from '@shared/constants';
import { ToastService } from '@shared/services/toast/toast.service';
import { TranslateService } from '@ngx-translate/core';
import * as ace from 'ace-builds';
import { Ace } from 'ace-builds';
import Editor = Ace.Editor;

@Component({
	selector: 'hyr-landing-settings',
	templateUrl: './landing-settings.component.html',
	styleUrls: ['./landing-settings.component.scss'],
})
export class LandingSettingsComponent implements OnInit, AfterViewInit {
	@ViewChild('htmlEditor') private htmlEditor!: ElementRef<HTMLElement>;
	@ViewChild('styleEditor') private styleEditor!: ElementRef<HTMLElement>;
	@ViewChild('javascriptEditor') private javascriptEditor!: ElementRef<HTMLElement>;
	formGroup: FormGroup = new FormGroup({});
	htmlEditorContent!: Editor;
	styleEditorContent!: Editor;
	javascriptEditorContent!: Editor;
	isHtmlCollapsed = false;
	isStyleCollapsed = false;
	isJavascriptCollapsed = false;

	constructor(
		private landingService: LandingService,
		private translateService: TranslateService,
		private toastService: ToastService,
	) {}

	ngOnInit(): void {}

	ngAfterViewInit(): void {
		if (this.htmlEditor && this.styleEditor && this.javascriptEditor) {
			ace.config.set('fontSize', '14px');
			ace.config.set('basePath', 'https://unpkg.com/ace-builds@1.4.12/src-noconflict');

			this.htmlEditorContent = ace.edit(this.htmlEditor.nativeElement);
			this.styleEditorContent = ace.edit(this.styleEditor.nativeElement);
			this.javascriptEditorContent = ace.edit(this.javascriptEditor.nativeElement);

			[this.htmlEditorContent, this.styleEditorContent, this.javascriptEditorContent].forEach(
				(editor: Editor) => {
					editor.setTheme('ace/theme/twilight');
					editor.session.setMode('ace/mode/html');
				},
			);

			this.landingService.getActiveLanding().subscribe((data: any) => {
				// fetch code and fill style , html , javascript in their editors
				this.htmlEditorContent.session.setValue(
					data.replace(/<style>[\s\S]*<\/style>/g, '').replace(/<script>[\s\S]*<\/script>/g, ''),
				);
				this.styleEditorContent.session.setValue(
					data.includes('<style>')
						? `<style> ${data.split('<style>').pop().split('</style>')[0]} </style>`
						: '<style></style>',
				);
				console.log(data.includes('</script>'));
				console.log(data.split('<script>').pop().split('</script>')[0]);
				this.javascriptEditorContent.session.setValue(
					data.includes('<script>')
						? `<script>${data.split('<script>').pop().split('</script>')[0]}</script>`
						: '<script></script>',
				);
			});
		}
	}

	formSubmitted(): void {
		this.landingService
			.updateLandingPage(
				this.styleEditorContent.getValue() +
					this.htmlEditorContent.getValue() +
					this.javascriptEditorContent.getValue(),
			)
			.subscribe(() => {
				this.toastService.show(
					this.translateService.instant('technical_settings.landing_page_updated_successfully'),
					{
						classname: 'bg-success text-light',
						delay: TOAST_DEFAULT_DELAY,
					},
				);
			});
	}
}
