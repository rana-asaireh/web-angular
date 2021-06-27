import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NgbRadioComponent } from './ngb-radio.component';

describe('NgbRadioComponent', () => {
	let component: NgbRadioComponent;
	let fixture: ComponentFixture<NgbRadioComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [NgbRadioComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(NgbRadioComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
