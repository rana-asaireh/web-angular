import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CertificatesItemComponent } from './certificates-item.component';

describe('CertificatesItemComponent', () => {
	let component: CertificatesItemComponent;
	let fixture: ComponentFixture<CertificatesItemComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CertificatesItemComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CertificatesItemComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
