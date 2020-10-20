// import the required animation functions from the angular animations module
import { trigger, style, transition, animate, keyframes, query, stagger } from '@angular/animations';


export const titleLoadingAnimation =
    //trigger name for attaching this animation to an element using the [@triggerName] syntax
    trigger('title', [
        // transition('* => *', [
        //     query('.loadingAnim', style({ opacity: 0, transform: 'translateX(0px)' }), { optional: true }),

        //     query('.loadingAnim', stagger('0ms', [
        //         animate('0ms 0.2s ease-out', style({ opacity: 1, transform: 'translateX(0)' })),
        //     ]), { optional: true }),

        //     query('.loadingAnim', [
        //         animate(200, style('*'))
        //     ], { optional: true })
        // ])
    ])
export const topHalfLoadingAnimation =
    trigger('top-half', [
        // transition('* => *', [
        //     query('.loadingAnim', style({ opacity: 0, transform: 'translateX(0px)' }), { optional: true }),

        //     query('.loadingAnim', stagger('0ms', [
        //         animate('0ms 0.2s ease-out', style({ opacity: 1, transform: 'translateX(0)' })),
        //     ]), { optional: true }),

        //     query('.loadingAnim', [
        //         animate(200, style('*'))
        //     ], { optional: true })
        // ])
    ])

export const bottomHalfLoadingAnimation =
    trigger('bottom-half', [
        // transition('* => *', [
        //     query('.loadingAnim', style({ opacity: 0, transform: 'translateY(-10px)' }), { optional: true }),

        //     query('.loadingAnim', stagger('000ms', [
        //         animate('000ms 0.2s ease-out', style({ opacity: 1, transform: 'translateX(0)' })),
        //     ]), { optional: true }),

        //     query('.loadingAnim', [
        //         animate(0, style('*'))
        //     ], { optional: true })
        // ])
    ])
