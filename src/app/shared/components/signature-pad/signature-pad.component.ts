import { AfterViewInit, Component, EventEmitter, Input, OnDestroy, Output, ViewChild } from '@angular/core';
import { SignaturePadComponent as signaturePad } from '@almothafar/angular-signature-pad';
import { FormControl, FormGroup } from '@angular/forms';

@Component({
	selector: 'hyr-signature-pad',
	templateUrl: './signature-pad.component.html',
	styleUrls: ['./signature-pad.component.scss'],
})
export class SignaturePadComponent implements AfterViewInit, OnDestroy {
	@Input() formGroup: FormGroup = new FormGroup({});
	@Input() controlName = 'pad_signature';
	@ViewChild('signature') public signaturePad: signaturePad | undefined;
	@Output() drawStarted = new EventEmitter<any>();
	@Output() drawCompleted = new EventEmitter<any>();
	signaturePadOptions = {
		canvasWidth: 450,
		canvasHeight: 120,
		backgroundColor: 'white',
	};

	ngAfterViewInit(): void {
		this.formGroup.addControl(this.controlName, new FormControl());
		this.signaturePad?.set('minWidth', 1);
	}

	clear(): void {
		this.signaturePad?.clear();
		this.formGroup.patchValue({ [this.controlName]: '' });
	}

	drawStart(): void {
		this.drawStarted.emit({ value: this.signaturePad?.toDataURL() });
	}

	drawComplete(): void {
		this.drawCompleted.emit({ value: this.signaturePad?.toDataURL() });
		this.formGroup.patchValue({ [this.controlName]: this.signaturePad?.toDataURL() });
	}

	ngOnDestroy(): void {
		this.formGroup.removeControl(this.controlName);
	}
}
