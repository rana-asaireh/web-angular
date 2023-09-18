import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VisaImgComponent } from './visa-img.component';

describe('VisaImgComponent', () => {
	let component: VisaImgComponent;
	let fixture: ComponentFixture<VisaImgComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [VisaImgComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(VisaImgComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
