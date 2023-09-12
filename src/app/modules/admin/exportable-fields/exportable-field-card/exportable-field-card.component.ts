import { Component, Input, OnInit, Output, EventEmitter, HostListener } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Checkbox } from '@shared/components/form-inputs/components/checkbox/checkbox';
import { InputsGeneratorService } from '@shared/components/form-inputs/services/inputs-generator.service';
import { LANGUAGE } from '@shared/constants/website-settings';
import { ExportableField } from '@shared/models/exportable-fields.model';
import { CurrentUserService } from '@shared/services/current-user/current-user.service';
@Component({
	selector: 'hyr-exportable-field-card',
	templateUrl: './exportable-field-card.component.html',
	styleUrls: ['./exportable-field-card.component.scss'],
})
export class ExportableFieldCardComponent implements OnInit {
	@Input() field!: ExportableField;
	@Input() canReorder = false;
	@Input() type!: string;
	@Input() index = 0;
	@Output() moveUp = new EventEmitter();
	@Output() moveDown = new EventEmitter();
	@Output() moveFirst = new EventEmitter();
	@Output() moveLast = new EventEmitter();

	form: FormGroup = new FormGroup({});
	selectCard = new Checkbox({
		key: 'selectCard',
		label: '',
		value: false,
		config: {
			hideTopLabel: true,
		},
	});
	lang!: string;
	JOP_APPLICATION = 'job-application';
	language = LANGUAGE.EN.toUpperCase();
	isXsScreen = false;

	constructor(
		private inputsGeneratorService: InputsGeneratorService,
		private currentUserService: CurrentUserService,
	) {}

	ngOnInit(): void {
		this.form.addControl('selectCard', this.inputsGeneratorService.generateFormControl(this.selectCard));
		this.lang = this.currentUserService.getCurrentLanguage().toUpperCase();
		this.checkScreenSize();
	}

	onSelect(event: any): void {
		this.field.select = event.control.value;
	}

	parentIsNotCol12() {
		// Assuming 'this' refers to your component instance and you want to check the parent's classes
		const parentElement = document.querySelector('.col-6.col-md-12.col-xxl-6'); // Adjust the selector as needed

		if (parentElement) {
			// Check if the parent element has the 'col-12' class
			return !parentElement.classList.contains('col-md-12');
		}

		// Default to true if the parent element is not found (or if there's an error in the selector)
		return true;
	}

	@HostListener('window:resize', ['$event'])
	onResize(_: any): void {
		// Call the checkScreenSize function when the window is resized.
		this.checkScreenSize();
	}

	// Function to determine the screen size based on window.innerWidth.
	private checkScreenSize(): void {
		this.isXsScreen = window.innerWidth < 576; // 576px is the Bootstrap breakpoint for xs screens.
	}
}
