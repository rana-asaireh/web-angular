import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UploadCSVFileComponent } from './upload-csvfile.component';

describe('UploadCSVFileComponent', () => {
	let component: UploadCSVFileComponent;
	let fixture: ComponentFixture<UploadCSVFileComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [UploadCSVFileComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(UploadCSVFileComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
