import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { AccordionContentComponent } from './accordion-content.component';
describe('AccordionContentComponent', () => {
	let component: AccordionContentComponent;
	let fixture: ComponentFixture<AccordionContentComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AccordionContentComponent],
			imports: [TranslateModule.forRoot()],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AccordionContentComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
