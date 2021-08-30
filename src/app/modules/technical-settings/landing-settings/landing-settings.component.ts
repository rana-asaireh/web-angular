import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TextArea } from '@shared/components/form-inputs/components/textarea/textarea';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { LandingService } from '../../landing-page/services/landing.service';

@Component({
	selector: 'hyr-landing-settings',
	templateUrl: './landing-settings.component.html',
	styleUrls: ['./landing-settings.component.scss'],
})
export class LandingSettingsComponent implements OnInit {
	formGroup: FormGroup = new FormGroup({});
	htmlEditor = new TextArea({
		key: 'html_editor',
		value: '',
		label: 'landing.html_editor',
		placeholder: 'landing.html_editor',
		config: {
			rows: 43,
			classes: 'bg-black text-white',
		},
	});
	styleEditor = new TextArea({
		key: 'style_editor',
		value: '',
		label: 'landing.style_editor',
		placeholder: 'landing.style_editor',
		config: {
			rows: 20,
			classes: 'bg-black text-white',
		},
	});
	javascriptEditor = new TextArea({
		key: 'javascript_editor',
		value: '',
		label: 'landing.javascript_editor',
		placeholder: 'landing.javascript_editor',
		config: {
			rows: 20,
			classes: 'bg-black text-white',
		},
	});
	constructor(private inputGeneratorService: InputsGeneratorService, private landingService: LandingService) {}

	ngOnInit(): void {
		this.formGroup = this.inputGeneratorService.generateFormGroup([
			this.htmlEditor,
			this.styleEditor,
			this.javascriptEditor,
		]);
		this.landingService.getActiveLanding().subscribe((data: any) => {
			// fetch code and fill style , html , javascript in their editors
			this.formGroup.patchValue({
				html_editor: data.replace(/<style>[\s\S]*<\/style>/g, '').replace(/<script>[\s\S]*<\/script>/g, ''),
			});
			this.formGroup.patchValue({ javascript_editor: data.split('<script>').pop().split('</script>')[0] });
			this.formGroup.patchValue({ style_editor: data.split('<style>').pop().split('</style>')[0] });
		});
	}

	formSubmitted(): void {
		console.log(this.formGroup);
		this.landingService
			.updateLandingPage(
				`
		    <style>${this.formGroup.value.style_editor}</style>
		    <script>${this.formGroup.value.javascript_editor}</script>
		    ${this.formGroup.value.html_editor}`,
			)
			.subscribe(() => {
				console.log('updated successfully');
			});
	}
}
