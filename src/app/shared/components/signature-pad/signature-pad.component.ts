import { AfterViewInit, Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { SignaturePad } from 'angular2-signaturepad';
import { FormControl, FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-signature-pad',
	templateUrl: './signature-pad.component.html',
	styleUrls: ['./signature-pad.component.scss'],
})
export class SignaturePadComponent implements AfterViewInit {
	@Input() formGroup: FormGroup = new FormGroup({});
	@ViewChild(SignaturePad) signaturePad: SignaturePad | undefined;
	@Output() drawStarted = new EventEmitter<any>();
	@Output() drawCompleted = new EventEmitter<any>();
	signaturePadOptions = {
		canvasWidth: 420,
		canvasHeight: 220,
	};

	constructor() {}

	ngAfterViewInit(): void {
		this.formGroup.addControl('pad_signature', new FormControl());
		this.signaturePad?.set('minWidth', 1);
	}

	clear(): void {
		this.signaturePad?.clear();
		this.formGroup.patchValue({ pad_signature: '' });
	}

	drawStart(): void {
		this.drawStarted.emit({ value: this.signaturePad?.toDataURL() });
	}

	drawComplete(): void {
		this.drawCompleted.emit({ value: this.signaturePad?.toDataURL() });
		this.formGroup.patchValue({ pad_signature: this.signaturePad?.toDataURL() });
	}
}
