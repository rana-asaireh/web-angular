import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FlatCardWrapperComponent } from './flat-card-wrapper.component';

describe('FlatCardWrapperComponent', () => {
	let component: FlatCardWrapperComponent;
	let fixture: ComponentFixture<FlatCardWrapperComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [FlatCardWrapperComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(FlatCardWrapperComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
