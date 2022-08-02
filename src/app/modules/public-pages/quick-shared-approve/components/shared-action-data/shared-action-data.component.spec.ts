import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedActionDataComponent } from './shared-action-data.component';

describe('SharedActionDataComponent', () => {
	let component: SharedActionDataComponent;
	let fixture: ComponentFixture<SharedActionDataComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedActionDataComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedActionDataComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
