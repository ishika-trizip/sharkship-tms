// 'use client';
// import React, { useEffect, useState } from 'react';
// // import './style.css';
// import { z } from 'zod';
// import {
//     Form,
//     FormControl,
//     FormField,
//     FormItem,
//     FormLabel,
//     FormMessage
// } from '@/components/ui/form';
// import { useForm } from 'react-hook-form';
// import { Input } from '@/components/ui/input';
// import { zodResolver } from '@hookform/resolvers/zod';
// import { Button } from '@/components/ui/button';
// import { Label } from '@/components/ui/label';
// import Link from 'next/link';
// import { Checkbox } from '@/components/ui/checkbox';
// import { cn } from '@/lib/utils';
// import { Eye, EyeOff, Loader2 } from 'lucide-react';
// import {
//     Select,
//     SelectContent,
//     SelectItem,
//     SelectTrigger,
//     SelectValue
// } from '@/components/ui/select';
// import { useMutation } from '@tanstack/react-query';
// import { userSignUpVerify } from '@/actions/auth-actions/user-signup';
// import { toast } from 'sonner';
// import { getPincodeDetails } from '@/actions/get-pincode-details';
// import { businessEntity, typeOfBusiness } from '@/lib/constant';
// import {
//     CardContent,
//     CardFooter,
//     CardHeader,
//     CardTitle
// } from '@/components/ui/card';
// import {
//     ChevronLeftIcon,
//     ChevronRightIcon,
//     Pencil1Icon
// } from '@radix-ui/react-icons';
// import { usePostHog } from 'posthog-js/react';
// // import PasswordRequirements from './PasswordRequirements';
// // import SignUpVerifyModal from '@/components/Modals/Signup-verify-modal';
// import { STEPS } from './constants';
// import Image from 'next/image';
// // import GoogleLogin from '../../sign-in/_components/GoogleLogin';

// interface Props {
//     searchParams: {
//         source?: string;
//         utm_medium?: string;
//     };
// }

// export const signUpFormSchema = z.object({
//     firstName: z.string().min(3, { message: 'First Name is required' }),
//     middleName: z.string().optional(),
//     lastName: z.string().min(3, { message: 'Last Name is required' }),
//     password: z
//         .string()
//         .min(8, { message: 'Password must be at least 8 characters long' })
//         .regex(/[A-Z]/, {
//             message: 'Password must contain at least 1 uppercase letter'
//         })
//         .regex(/[a-z]/, {
//             message: 'Password must contain at least 1 lowercase letter'
//         })
//         .regex(/[0-9]/, { message: 'Password must contain at least 1 number' })
//         .regex(/[^A-Za-z0-9]/, {
//             message: 'Password must contain at least 1 special character'
//         }),
//     email: z.string().email({ message: 'Enter valid email' }),
//     phone_no: z
//         .string()
//         .min(10, { message: 'Phone Number is required' })
//         .regex(/^\d{10}$/, { message: 'Invalid phone number' }),

//     businessName: z
//         .string()
//         .min(3, { message: 'Business Name is required' }),

//     typeOfBusiness: z
//         .string()
//         .min(1, { message: 'Please select the type of business' }),

//     entityType: z
//         .string()
//         .min(1, { message: 'Please select the business entity' }),

//     businessAddress: z.object({
//         address_lane1: z
//             .string()
//             .min(3, { message: 'Address Line 1 is required' }),

//         address_lane2: z.string().optional(),

//         Pin: z
//             .string()
//             .regex(/^\d{6}$/, { message: 'Invalid Pin' }),

//         landmark: z.string().optional(),

//         city: z
//             .string()
//             .min(3, { message: 'Enter valid City' }),

//         state: z
//             .string()
//             .min(3, { message: 'Enter valid State' }),

//     }),
//     source: z.string().optional()
// });

// type Inputs = z.infer<typeof signUpFormSchema>;
// type FieldName = keyof Inputs;

// const SignUpForm = ({ searchParams }: Props) => {
//     const params = useSearchParamsValue();
//     const posthog = usePostHog();
//     const [show, setShow] = useState(false);
//     const [isOpen, setIsOpen] = useState(false);
//     const [checked, setChecked] = useState(false);
//     const [previousStep, setPreviousStep] = useState<number>(0);
//     const [currentStep, setCurrentStep] = useState<number>(0);
//     const [expandedSection, setExpandedSection] = useState<
//         'personal' | 'company' | null
//     >('personal');
//     const [criteria, setCriteria] = useState({
//         minLength: false,
//         hasUppercase: false,
//         hasLowercase: false,
//         hasNumber: false,
//         hasSpecial: false
//     });

//     const form = useForm<z.infer<typeof signUpFormSchema>>({
//         resolver: zodResolver(signUpFormSchema),
//         defaultValues: {
//             firstName: '',
//             middleName: '',
//             lastName: '',
//             password: '',
//             email: '',
//             businessName: '',
//             typeOfBusiness: '',
//             entityType: '',
//             businessAddress: {
//                 address_lane1: '',
//                 address_lane2: '',
//                 landmark: '',
//                 city: '',
//                 state: ''
//             },
//             source: searchParams?.utm_medium
//                 ? searchParams.utm_medium.toUpperCase()
//                 : 'ORGANIC'
//         }
//     });

//     const debounce = (func: Function, wait: number) => {
//         let timeout: NodeJS.Timeout;
//         return function executedFunction(...args: any[]) {
//             const later = () => {
//                 clearTimeout(timeout);
//                 func(...args);
//             };
//             clearTimeout(timeout);
//             timeout = setTimeout(later, wait);
//         };
//     };
//     // Debounced function to track form field changes
//     const trackFieldChange = debounce((fieldName: string, value: any) => {
//         posthog.capture('form_field_interaction', {
//             field_name: fieldName,
//             field_value: value,
//             form_step: currentStep,
//             timestamp: new Date().toISOString()
//         });
//     }, 500); // Wait 500ms after the user stops typing

//     const formWatcher = form.watch;

//     useEffect(() => {
//         const subscription = formWatcher((value, { name, type }) => {
//             if (name && type === 'change') {
//                 trackFieldChange(name, value[name as keyof typeof value]);
//             }
//         });

//         return () => subscription.unsubscribe();
//     }, [formWatcher]);

//     useEffect(() => {
//         if (searchParams?.source === 'landing_page') {
//             posthog.capture('signup_page_viewed', {
//                 source: 'landing_page',
//                 timestamp: new Date().toISOString()
//             });
//         }
//     }, []);

//     useEffect(() => {
//         posthog.startSessionRecording();
//     }, []);

//     const handleSectionClick = (section: 'personal' | 'company') => {
//         setExpandedSection(prev => (prev === section ? null : section));
//     };

//     const handlePencilClick = (step: number) => {
//         setCurrentStep(step);
//     };

//     // Track step navigation
//     const next = async () => {
//         const fields = STEPS[currentStep].fields;
//         const output = await form.trigger(fields as FieldName[], {
//             shouldFocus: true
//         });

//         if (!output) {
//             posthog.capture('form_step_validation_error', {
//                 step: currentStep,
//                 fields: fields,
//                 timestamp: new Date().toISOString()
//             });
//             return;
//         }

//         if (currentStep < STEPS.length - 1) {
//             setPreviousStep(currentStep);
//             setCurrentStep(step => step + 1);

//             posthog.capture('form_step_completed', {
//                 previous_step: currentStep,
//                 next_step: currentStep + 1,
//                 timestamp: new Date().toISOString(),
//                 // add the form fields and value here which are filled in the current steps
//                 form_values: form.getValues()
//             });
//         }
//         // if (currentStep === 0) {
//         //   if (
//         //     typeof window !== 'undefined' &&
//         //     window.gtag_report_conversion &&
//         //     params.get('gclid')
//         //   ) {
//         //     window.gtag_report_conversion();
//         //   }
//         // }
//     };

//     const prev = () => {
//         if (currentStep > 0) {
//             setPreviousStep(currentStep);
//             setCurrentStep(step => step - 1);

//             posthog.capture('form_step_back', {
//                 previous_step: currentStep,
//                 next_step: currentStep - 1,
//                 timestamp: new Date().toISOString()
//             });
//         }
//     };

//     const signUpVerifyMutation = useMutation({
//         mutationFn: async (values: z.infer<typeof signUpFormSchema>) =>
//             await userSignUpVerify(Number(values.phone_no)),
//         mutationKey: ['register-user'],
//         onError: error => {
//             toast.error(error.message);
//         },
//         onSuccess: async data => {
//             setIsOpen(true);
//             toast.success('OTP sent to your registered mobile number');
//             posthog.capture('signup_form_submitted', {
//                 source: 'customer_panel',
//                 form_data: data,
//                 timestamp: new Date().toISOString()
//             });
//         }
//     });

//     // Track form field render time
//     useEffect(() => {
//         posthog.capture('form_step_viewed', {
//             step: currentStep,
//             timestamp: new Date().toISOString(),
//             source: 'customer_panel'
//         });
//     }, [currentStep]);

//     // Track form submission
//     const onSubmit = async (values: z.infer<typeof signUpFormSchema>) => {
//         if (!checked) {
//             toast.error('Please accept the terms and conditions');
//             posthog.capture('form_submission_error', {
//                 error_type: 'terms_not_accepted',
//                 source: 'customer_panel',
//                 timestamp: new Date().toISOString()
//             });
//             return;
//         }

//         // Track successful form submission
//         posthog.capture('form_submitted', {
//             form_values: {
//                 ...values,
//                 password: '*******'
//             },
//             timestamp: new Date().toISOString(),
//             source: 'customer_panel'
//         });

//         signUpVerifyMutation.mutate(values);
//     };

//     const password = form.watch('password');

//     useEffect(() => {
//         const newCriteria = {
//             minLength: password.length >= 8,
//             hasUppercase: /[A-Z]/.test(password),
//             hasLowercase: /[a-z]/.test(password),
//             hasNumber: /[0-9]/.test(password),
//             hasSpecial: /[^A-Za-z0-9]/.test(password)
//         };
//         setCriteria(newCriteria);
//     }, [password]);

//     return (
//         <>
//             <div className="flex min-h-dvh flex-col justify-center md:px-12">
//                 <CardHeader className="">
//                     <CardTitle className="flex items-center justify-center">
//                         <div className="h-[32px]">
//                             <Image src="/logo-color.svg" alt="logo" width={180} height={32} />
//                         </div>
//                     </CardTitle>
//                 </CardHeader>
//                 <CardContent className="z-10 flex h-fit flex-col items-center justify-center overflow-y-auto py-0">
//                     <div className="w-full py-10 pb-5">
//                         <div className="mb-4 flex flex-col items-center justify-center">
//                             <span className="text-xl font-normal text-black/80">
//                                 Create your account for free
//                             </span>
//                         </div>
//                         <Form {...form}>
//                             <form
//                                 onSubmit={form.handleSubmit(onSubmit)}
//                                 className="grid items-center gap-6"
//                                 autoComplete="off"
//                             >
//                                 {currentStep == 0 && (
//                                     <div className="flex flex-col gap-y-4">
//                                         <p className="mt-4 text-xl font-medium">
//                                             Personal Details:
//                                         </p>
//                                         <div className="mt-2 grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
//                                             <FormField
//                                                 control={form.control}
//                                                 name="firstName"
//                                                 render={({ field }) => (
//                                                     <FormItem className="relative w-full">
//                                                         <FormControl>
//                                                             <Input
//                                                                 type="text"
//                                                                 id="firstName"
//                                                                 autoComplete="off"
//                                                                 placeholder=""
//                                                                 className={cn(
//                                                                     'border-blue-gray-200 text-blue-gray-700 placeholder-shown:border-blue-gray-200 placeholder-shown:border-t-blue-gray-200 focus:border-1 disabled:bg-blue-gray-50 peer w-full rounded-md border bg-transparent px-3 py-3 font-sans text-sm font-normal shadow-xl outline outline-0 transition-all duration-200 placeholder-shown:border focus:border-primary focus:border-t-transparent focus:outline-0 disabled:border-0',
//                                                                     field.value ? 'border-t-transparent' : ''
//                                                                 )}
//                                                                 {...field}
//                                                             />
//                                                         </FormControl>
//                                                         <FormLabel
//                                                             htmlFor="firstName"
//                                                             className="before:content[' '] after:content[' '] before:border-blue-gray-200 after:border-blue-gray-200 peer-focus:before:border-t-1 peer-focus:before:border-l-1 peer-focus:after:border-t-1 peer-focus:after:border-r-1 pointer-events-none absolute -top-[13px] left-0 flex w-full select-none text-[11px] font-normal leading-tight text-black transition-all before:pointer-events-none before:mr-1 before:mt-[6.5px] before:box-border before:block before:h-1.5 before:w-2.5 before:rounded-tl-md before:border-l before:border-t before:transition-all after:pointer-events-none after:ml-1 after:mt-[6.5px] after:box-border after:block after:h-1.5 after:w-2.5 after:flex-grow after:rounded-tr-md after:border-r after:border-t after:transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:leading-[4.1] peer-placeholder-shown:text-black peer-placeholder-shown:before:border-transparent peer-placeholder-shown:after:border-transparent peer-focus:text-[11px] peer-focus:leading-tight peer-focus:text-primary peer-focus:before:!border-primary peer-focus:after:!border-primary peer-disabled:text-transparent peer-disabled:before:border-transparent peer-disabled:after:border-transparent peer-disabled:peer-placeholder-shown:text-primary"
//                                                         >
//                                                             First Name<span className="text-red-600">*</span>
//                                                         </FormLabel>
//                                                         <FormMessage />
//                                                     </FormItem>
//                                                 )}
//                                             />
//                                             <FormField
//                                                 control={form.control}
//                                                 name="lastName"
//                                                 render={({ field }) => (
//                                                     <FormItem className="relative w-full">
//                                                         <FormControl>
//                                                             <Input
//                                                                 type="text"
//                                                                 id="lastName"
//                                                                 autoComplete="off"
//                                                                 placeholder=""
//                                                                 className={cn(
//                                                                     'border-blue-gray-200 text-blue-gray-700 placeholder-shown:border-blue-gray-200 placeholder-shown:border-t-blue-gray-200 focus:border-1 disabled:bg-blue-gray-50 peer w-full rounded-md border bg-transparent px-3 py-3 font-sans text-sm font-normal shadow-xl outline outline-0 transition-all duration-200 placeholder-shown:border autofill:shadow-[inset_0_0_0px_1000px_rgb(255,255,255)] focus:border-primary focus:border-t-transparent focus:outline-0 disabled:border-0',
//                                                                     field.value ? 'border-t-transparent' : ''
//                                                                 )}
//                                                                 {...field}
//                                                             />
//                                                         </FormControl>
//                                                         <FormLabel
//                                                             htmlFor="lastName"
//                                                             className="before:content[' '] after:content[' '] before:border-blue-gray-200 after:border-blue-gray-200 peer-focus:before:border-t-1 peer-focus:before:border-l-1 peer-focus:after:border-t-1 peer-focus:after:border-r-1 pointer-events-none absolute -top-[13px] left-0 flex w-full select-none text-[11px] font-normal leading-tight text-black transition-all before:pointer-events-none before:mr-1 before:mt-[6.5px] before:box-border before:block before:h-1.5 before:w-2.5 before:rounded-tl-md before:border-l before:border-t before:transition-all after:pointer-events-none after:ml-1 after:mt-[6.5px] after:box-border after:block after:h-1.5 after:w-2.5 after:flex-grow after:rounded-tr-md after:border-r after:border-t after:transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:leading-[4.1] peer-placeholder-shown:text-black peer-placeholder-shown:before:border-transparent peer-placeholder-shown:after:border-transparent peer-focus:text-[11px] peer-focus:leading-tight peer-focus:text-primary peer-focus:before:!border-primary peer-focus:after:!border-primary peer-disabled:text-transparent peer-disabled:before:border-transparent peer-disabled:after:border-transparent peer-disabled:peer-placeholder-shown:text-primary"
//                                                         >
//                                                             Last Name<span className="text-red-600">*</span>
//                                                         </FormLabel>
//                                                         <FormMessage />
//                                                     </FormItem>
//                                                 )}
//                                             />
//                                         </div>
//                                         <div className="grid grid-cols-1 gap-x-6 gap-y-4">
//                                             <FormField
//                                                 control={form.control}
//                                                 name="email"
//                                                 render={({ field }) => (
//                                                     <FormItem className="relative w-full">
//                                                         <FormControl>
//                                                             <Input
//                                                                 type="email"
//                                                                 id="email"
//                                                                 autoComplete="off"
//                                                                 autoSave="off"
//                                                                 placeholder=""
//                                                                 className={cn(
//                                                                     'border-blue-gray-200 text-blue-gray-700 placeholder-shown:border-blue-gray-200 placeholder-shown:border-t-blue-gray-200 focus:border-1 disabled:bg-blue-gray-50 peer w-full rounded-md border bg-transparent px-3 py-3 font-sans text-sm font-normal shadow-xl outline outline-0 transition-all duration-200 placeholder-shown:border autofill:shadow-[inset_0_0_0px_1000px_rgb(255,255,255)] focus:border-primary focus:border-t-transparent focus:outline-0 disabled:border-0',
//                                                                     field.value ? 'border-t-transparent' : ''
//                                                                 )}
//                                                                 {...field}
//                                                             />
//                                                         </FormControl>
//                                                         <FormLabel
//                                                             htmlFor="email"
//                                                             className="before:content[' '] after:content[' '] before:border-blue-gray-200 after:border-blue-gray-200 peer-focus:before:border-t-1 peer-focus:before:border-l-1 peer-focus:after:border-t-1 peer-focus:after:border-r-1 pointer-events-none absolute -top-[13px] left-0 flex w-full select-none text-[11px] font-normal leading-tight text-black transition-all before:pointer-events-none before:mr-1 before:mt-[6.5px] before:box-border before:block before:h-1.5 before:w-2.5 before:rounded-tl-md before:border-l before:border-t before:transition-all after:pointer-events-none after:ml-1 after:mt-[6.5px] after:box-border after:block after:h-1.5 after:w-2.5 after:flex-grow after:rounded-tr-md after:border-r after:border-t after:transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:leading-[4.1] peer-placeholder-shown:text-black peer-placeholder-shown:before:border-transparent peer-placeholder-shown:after:border-transparent peer-focus:text-[11px] peer-focus:leading-tight peer-focus:text-primary peer-focus:before:!border-primary peer-focus:after:!border-primary peer-disabled:text-transparent peer-disabled:before:border-transparent peer-disabled:after:border-transparent peer-disabled:peer-placeholder-shown:text-primary"
//                                                         >
//                                                             Email<span className="text-red-600">*</span>
//                                                         </FormLabel>
//                                                         <FormMessage />
//                                                     </FormItem>
//                                                 )}
//                                             />
//                                             <FormField
//                                                 control={form.control}
//                                                 name="phone_no"
//                                                 render={({ field }) => (
//                                                     <FormItem className="relative w-full">
//                                                         <FormControl>
//                                                             <Input
//                                                                 type="number"
//                                                                 id="phone_no"
//                                                                 autoComplete="false"
//                                                                 placeholder=""
//                                                                 min={0}
//                                                                 className={cn(
//                                                                     'border-blue-gray-200 text-blue-gray-700 placeholder-shown:border-blue-gray-200 placeholder-shown:border-t-blue-gray-200 focus:border-1 disabled:bg-blue-gray-50 peer w-full rounded-md border bg-transparent px-3 py-3 font-sans text-sm font-normal shadow-xl outline outline-0 transition-all duration-200 placeholder-shown:border autofill:shadow-[inset_0_0_0px_1000px_rgb(255,255,255)] focus:border-primary focus:border-t-transparent focus:outline-0 disabled:border-0',
//                                                                     field.value ? 'border-t-transparent' : ''
//                                                                 )}
//                                                                 {...field}
//                                                                 onChange={e => {
//                                                                     const value = e.target.value.replace(
//                                                                         /\D/g,
//                                                                         ''
//                                                                     );
//                                                                     field.onChange(value ? Number(value) : null);
//                                                                 }}
//                                                             />
//                                                         </FormControl>
//                                                         <FormLabel
//                                                             htmlFor="phone_no"
//                                                             className="before:content[' '] after:content[' '] before:border-blue-gray-200 after:border-blue-gray-200 peer-focus:before:border-t-1 peer-focus:before:border-l-1 peer-focus:after:border-t-1 peer-focus:after:border-r-1 pointer-events-none absolute -top-[13px] left-0 flex w-full select-none text-[11px] font-normal leading-tight text-black transition-all before:pointer-events-none before:mr-1 before:mt-[6.5px] before:box-border before:block before:h-1.5 before:w-2.5 before:rounded-tl-md before:border-l before:border-t before:transition-all after:pointer-events-none after:ml-1 after:mt-[6.5px] after:box-border after:block after:h-1.5 after:w-2.5 after:flex-grow after:rounded-tr-md after:border-r after:border-t after:transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:leading-[4.1] peer-placeholder-shown:text-black peer-placeholder-shown:before:border-transparent peer-placeholder-shown:after:border-transparent peer-focus:text-[11px] peer-focus:leading-tight peer-focus:text-primary peer-focus:before:!border-primary peer-focus:after:!border-primary peer-disabled:text-transparent peer-disabled:before:border-transparent peer-disabled:after:border-transparent peer-disabled:peer-placeholder-shown:text-primary"
//                                                         >
//                                                             Phone Number
//                                                             <span className="text-red-600">*</span>
//                                                         </FormLabel>
//                                                         <FormMessage />
//                                                     </FormItem>
//                                                 )}
//                                             />
//                                             <FormField
//                                                 control={form.control}
//                                                 name="password"
//                                                 render={({ field }) => (
//                                                     <FormItem className="relative w-full">
//                                                         <FormControl>
//                                                             <Input
//                                                                 type={show ? 'text' : 'password'}
//                                                                 id="password"
//                                                                 autoComplete="new-password"
//                                                                 placeholder=""
//                                                                 className={cn(
//                                                                     'border-blue-gray-200 text-blue-gray-700 placeholder-shown:border-blue-gray-200 placeholder-shown:border-t-blue-gray-200 focus:border-1 disabled:bg-blue-gray-50 peer w-full rounded-md border bg-transparent px-3 py-3 font-sans text-sm font-normal shadow-xl outline outline-0 transition-all duration-200 placeholder-shown:border autofill:shadow-[inset_0_0_0px_1000px_rgb(255,255,255)] focus:border-primary focus:border-t-transparent focus:outline-0 disabled:border-0',
//                                                                     field.value ? 'border-t-transparent' : ''
//                                                                 )}
//                                                                 {...field}
//                                                             />
//                                                         </FormControl>
//                                                         <FormLabel
//                                                             htmlFor="password"
//                                                             className="before:content[' '] after:content[' '] before:border-blue-gray-200 after:border-blue-gray-200 peer-focus:before:border-t-1 peer-focus:before:border-l-1 peer-focus:after:border-t-1 peer-focus:after:border-r-1 pointer-events-none absolute -top-[13px] left-0 flex w-full select-none text-[11px] font-normal leading-tight text-black transition-all before:pointer-events-none before:mr-1 before:mt-[6.5px] before:box-border before:block before:h-1.5 before:w-2.5 before:rounded-tl-md before:border-l before:border-t before:transition-all after:pointer-events-none after:ml-1 after:mt-[6.5px] after:box-border after:block after:h-1.5 after:w-2.5 after:flex-grow after:rounded-tr-md after:border-r after:border-t after:transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:leading-[4.1] peer-placeholder-shown:text-black peer-placeholder-shown:before:border-transparent peer-placeholder-shown:after:border-transparent peer-focus:text-[11px] peer-focus:leading-tight peer-focus:text-primary peer-focus:before:!border-primary peer-focus:after:!border-primary peer-disabled:text-transparent peer-disabled:before:border-transparent peer-disabled:after:border-transparent peer-disabled:peer-placeholder-shown:text-primary"
//                                                         >
//                                                             Password<span className="text-red-600">*</span>
//                                                         </FormLabel>
//                                                         <div className="peer absolute right-3 top-[7px]">
//                                                             {show ? (
//                                                                 <Eye
//                                                                     size={18}
//                                                                     className="peer:transition-all peer:duration-200 peer:ease-in-out peer:transform peer:hover:scale-110 cursor-pointer"
//                                                                     onClick={() => setShow(!show)}
//                                                                     data-testid="hide-password"
//                                                                 />
//                                                             ) : (
//                                                                 <EyeOff
//                                                                     size={18}
//                                                                     className="peer:transition-all peer:duration-200 peer:ease-in-out peer:transform peer:hover:scale-110 cursor-pointer"
//                                                                     onClick={() => setShow(!show)}
//                                                                     data-testid="show-password"
//                                                                 />
//                                                             )}
//                                                         </div>
//                                                     </FormItem>
//                                                 )}
//                                             />
//                                             {/* {form.getFieldState('password').isDirty && (
//                         <PasswordRequirements criteria={criteria} />
//                       )} */}
//                                         </div>
//                                     </div>
//                                 )}
//                                 {currentStep === 1 && (
//                                     <div className="flex flex-col gap-y-4">
//                                         <p className="mt-4 text-xl font-medium">Company Details:</p>
//                                         <div className="mt-2 grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
//                                             <FormField
//                                                 control={form.control}
//                                                 name="businessName"
//                                                 render={({ field }) => (
//                                                     <FormItem className="relative col-span-2 w-full">
//                                                         <FormControl>
//                                                             <Input
//                                                                 type="text"
//                                                                 id="businessName"
//                                                                 autoComplete="off"
//                                                                 placeholder=""
//                                                                 className={cn(
//                                                                     'border-blue-gray-200 text-blue-gray-700 placeholder-shown:border-blue-gray-200 placeholder-shown:border-t-blue-gray-200 focus:border-1 disabled:bg-blue-gray-50 peer w-full rounded-md border bg-transparent px-3 py-3 font-sans text-sm font-normal shadow-xl outline outline-0 transition-all duration-200 placeholder-shown:border autofill:shadow-[inset_0_0_0px_1000px_rgb(255,255,255)] focus:border-primary focus:border-t-transparent focus:outline-0 disabled:border-0',
//                                                                     field.value ? 'border-t-transparent' : ''
//                                                                 )}
//                                                                 {...field}
//                                                             />
//                                                         </FormControl>
//                                                         <FormLabel
//                                                             htmlFor="businessName"
//                                                             className="before:content[' '] after:content[' '] before:border-blue-gray-200 after:border-blue-gray-200 peer-focus:before:border-t-1 peer-focus:before:border-l-1 peer-focus:after:border-t-1 peer-focus:after:border-r-1 pointer-events-none absolute -top-[13px] left-0 flex w-full select-none text-[11px] font-normal leading-tight text-black transition-all before:pointer-events-none before:mr-1 before:mt-[6.5px] before:box-border before:block before:h-1.5 before:w-2.5 before:rounded-tl-md before:border-l before:border-t before:transition-all after:pointer-events-none after:ml-1 after:mt-[6.5px] after:box-border after:block after:h-1.5 after:w-2.5 after:flex-grow after:rounded-tr-md after:border-r after:border-t after:transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:leading-[4.1] peer-placeholder-shown:text-black peer-placeholder-shown:before:border-transparent peer-placeholder-shown:after:border-transparent peer-focus:text-[11px] peer-focus:leading-tight peer-focus:text-primary peer-focus:before:!border-primary peer-focus:after:!border-primary peer-disabled:text-transparent peer-disabled:before:border-transparent peer-disabled:after:border-transparent peer-disabled:peer-placeholder-shown:text-primary"
//                                                         >
//                                                             Business Name
//                                                             <span className="text-red-600">*</span>
//                                                         </FormLabel>
//                                                         <FormMessage />
//                                                     </FormItem>
//                                                 )}
//                                             />
//                                             <FormField
//                                                 control={form.control}
//                                                 name="typeOfBusiness"
//                                                 render={({ field }) => (
//                                                     <FormItem className="bg-white">
//                                                         <Select
//                                                             onValueChange={field.onChange}
//                                                             defaultValue={field.value}
//                                                         >
//                                                             <FormControl>
//                                                                 <SelectTrigger className="h-[46px] w-full rounded-md bg-transparent text-sm font-normal focus:outline-0 focus:ring-0 focus:ring-offset-0">
//                                                                     <SelectValue placeholder="Category of Business" />
//                                                                 </SelectTrigger>
//                                                             </FormControl>
//                                                             <SelectContent className="h-[200px]">
//                                                                 {typeOfBusiness.map((item, index) => (
//                                                                     <SelectItem key={index} value={item}>
//                                                                         {item}
//                                                                     </SelectItem>
//                                                                 ))}
//                                                             </SelectContent>
//                                                         </Select>
//                                                         <FormMessage />
//                                                     </FormItem>
//                                                 )}
//                                             />
//                                             <FormField
//                                                 control={form.control}
//                                                 name="entityType"
//                                                 render={({ field }) => (
//                                                     <FormItem className="bg-white">
//                                                         <Select
//                                                             onValueChange={field.onChange}
//                                                             defaultValue={field.value}
//                                                         >
//                                                             <FormControl>
//                                                                 <SelectTrigger className="h-[46px] w-full rounded-md bg-transparent text-sm font-normal focus:outline-0 focus:ring-0 focus:ring-offset-0">
//                                                                     <SelectValue placeholder="Business Entity" />
//                                                                 </SelectTrigger>
//                                                             </FormControl>
//                                                             <SelectContent>
//                                                                 {businessEntity.map((item, index) => (
//                                                                     <SelectItem key={index} value={item.value}>
//                                                                         {item.label}
//                                                                     </SelectItem>
//                                                                 ))}
//                                                             </SelectContent>
//                                                         </Select>
//                                                         <FormMessage />
//                                                     </FormItem>
//                                                 )}
//                                             />
//                                             <FormField
//                                                 control={form.control}
//                                                 name="businessAddress.address_lane1"
//                                                 render={({ field }) => (
//                                                     <FormItem className="relative w-full">
//                                                         <FormControl>
//                                                             <Input
//                                                                 type="text"
//                                                                 id="address_lane1"
//                                                                 autoComplete="off"
//                                                                 placeholder=""
//                                                                 className={cn(
//                                                                     'border-blue-gray-200 text-blue-gray-700 placeholder-shown:border-blue-gray-200 placeholder-shown:border-t-blue-gray-200 focus:border-1 disabled:bg-blue-gray-50 peer w-full rounded-md border bg-transparent px-3 py-3 font-sans text-sm font-normal shadow-xl outline outline-0 transition-all duration-200 placeholder-shown:border autofill:shadow-[inset_0_0_0px_1000px_rgb(255,255,255)] focus:border-primary focus:border-t-transparent focus:outline-0 disabled:border-0',
//                                                                     field.value ? 'border-t-transparent' : ''
//                                                                 )}
//                                                                 {...field}
//                                                             />
//                                                         </FormControl>
//                                                         <FormLabel
//                                                             htmlFor="address_lane1"
//                                                             className="before:content[' '] after:content[' '] before:border-blue-gray-200 after:border-blue-gray-200 peer-focus:before:border-t-1 peer-focus:before:border-l-1 peer-focus:after:border-t-1 peer-focus:after:border-r-1 pointer-events-none absolute -top-[13px] left-0 flex w-full select-none text-[11px] font-normal leading-tight text-black transition-all before:pointer-events-none before:mr-1 before:mt-[6.5px] before:box-border before:block before:h-1.5 before:w-2.5 before:rounded-tl-md before:border-l before:border-t before:transition-all after:pointer-events-none after:ml-1 after:mt-[6.5px] after:box-border after:block after:h-1.5 after:w-2.5 after:flex-grow after:rounded-tr-md after:border-r after:border-t after:transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:leading-[4.1] peer-placeholder-shown:text-black peer-placeholder-shown:before:border-transparent peer-placeholder-shown:after:border-transparent peer-focus:text-[11px] peer-focus:leading-tight peer-focus:text-primary peer-focus:before:!border-primary peer-focus:after:!border-primary peer-disabled:text-transparent peer-disabled:before:border-transparent peer-disabled:after:border-transparent peer-disabled:peer-placeholder-shown:text-primary"
//                                                         >
//                                                             Address Line 1
//                                                             <span className="text-red-600">*</span>
//                                                         </FormLabel>
//                                                         <FormMessage />
//                                                     </FormItem>
//                                                 )}
//                                             />
//                                             <FormField
//                                                 control={form.control}
//                                                 name="businessAddress.address_lane2"
//                                                 render={({ field }) => (
//                                                     <FormItem className="relative w-full">
//                                                         <FormControl>
//                                                             <Input
//                                                                 type="text"
//                                                                 id="address_lane2"
//                                                                 autoComplete="off"
//                                                                 placeholder=""
//                                                                 className={cn(
//                                                                     'border-blue-gray-200 text-blue-gray-700 placeholder-shown:border-blue-gray-200 placeholder-shown:border-t-blue-gray-200 focus:border-1 disabled:bg-blue-gray-50 peer w-full rounded-md border bg-transparent px-3 py-3 font-sans text-sm font-normal shadow-xl outline outline-0 transition-all duration-200 placeholder-shown:border autofill:shadow-[inset_0_0_0px_1000px_rgb(255,255,255)] focus:border-primary focus:border-t-transparent focus:outline-0 disabled:border-0',
//                                                                     field.value ? 'border-t-transparent' : ''
//                                                                 )}
//                                                                 {...field}
//                                                             />
//                                                         </FormControl>
//                                                         <FormLabel
//                                                             htmlFor="address_lane2"
//                                                             className="before:content[' '] after:content[' '] before:border-blue-gray-200 after:border-blue-gray-200 peer-focus:before:border-t-1 peer-focus:before:border-l-1 peer-focus:after:border-t-1 peer-focus:after:border-r-1 pointer-events-none absolute -top-[13px] left-0 flex w-full select-none text-[11px] font-normal leading-tight text-black transition-all before:pointer-events-none before:mr-1 before:mt-[6.5px] before:box-border before:block before:h-1.5 before:w-2.5 before:rounded-tl-md before:border-l before:border-t before:transition-all after:pointer-events-none after:ml-1 after:mt-[6.5px] after:box-border after:block after:h-1.5 after:w-2.5 after:flex-grow after:rounded-tr-md after:border-r after:border-t after:transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:leading-[4.1] peer-placeholder-shown:text-black peer-placeholder-shown:before:border-transparent peer-placeholder-shown:after:border-transparent peer-focus:text-[11px] peer-focus:leading-tight peer-focus:text-primary peer-focus:before:!border-primary peer-focus:after:!border-primary peer-disabled:text-transparent peer-disabled:before:border-transparent peer-disabled:after:border-transparent peer-disabled:peer-placeholder-shown:text-primary"
//                                                         >
//                                                             Address Line 2
//                                                         </FormLabel>
//                                                         <FormMessage />
//                                                     </FormItem>
//                                                 )}
//                                             />
//                                             <FormField
//                                                 control={form.control}
//                                                 name="businessAddress.Pin"
//                                                 render={({ field }) => (
//                                                     <FormItem className="relative w-full">
//                                                         <FormControl>
//                                                             <Input
//                                                                 type="number"
//                                                                 id="Pin"
//                                                                 min={0}
//                                                                 autoComplete="off"
//                                                                 placeholder=""
//                                                                 className={cn(
//                                                                     'border-blue-gray-200 text-blue-gray-700 placeholder-shown:border-blue-gray-200 placeholder-shown:border-t-blue-gray-200 focus:border-1 disabled:bg-blue-gray-50 peer w-full rounded-md border bg-transparent px-3 py-3 font-sans text-sm font-normal shadow-xl outline outline-0 transition-all duration-200 placeholder-shown:border autofill:shadow-[inset_0_0_0px_1000px_rgb(255,255,255)] focus:border-primary focus:border-t-transparent focus:outline-0 disabled:border-0',
//                                                                     field.value ? 'border-t-transparent' : ''
//                                                                 )}
//                                                                 onChange={e => {
//                                                                     if (e.target.value.length === 6) {
//                                                                         getPincodeDetails(
//                                                                             Number(e.target.value)
//                                                                         ).then(data => {
//                                                                             if (data.error) {
//                                                                                 toast.error(data.message);
//                                                                             } else {
//                                                                                 if (!data.data) return;
//                                                                                 form.setValue(
//                                                                                     'businessAddress.city',
//                                                                                     data.data?.city
//                                                                                 );
//                                                                                 form.setValue(
//                                                                                     'businessAddress.state',
//                                                                                     data.data?.state
//                                                                                 );
//                                                                             }
//                                                                         });
//                                                                     }
//                                                                     field.onChange(Number(e.target.value));
//                                                                 }}
//                                                                 defaultValue={field.value}
//                                                                 name={field.name}
//                                                                 onBlur={field.onBlur}
//                                                                 //   value={field.value}
//                                                                 ref={field.ref}
//                                                                 disabled={field.disabled}
//                                                             />
//                                                         </FormControl>
//                                                         <FormLabel
//                                                             htmlFor="Pin"
//                                                             className="before:content[' '] after:content[' '] before:border-blue-gray-200 after:border-blue-gray-200 peer-focus:before:border-t-1 peer-focus:before:border-l-1 peer-focus:after:border-t-1 peer-focus:after:border-r-1 pointer-events-none absolute -top-[13px] left-0 flex w-full select-none text-[11px] font-normal leading-tight text-black transition-all before:pointer-events-none before:mr-1 before:mt-[6.5px] before:box-border before:block before:h-1.5 before:w-2.5 before:rounded-tl-md before:border-l before:border-t before:transition-all after:pointer-events-none after:ml-1 after:mt-[6.5px] after:box-border after:block after:h-1.5 after:w-2.5 after:flex-grow after:rounded-tr-md after:border-r after:border-t after:transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:leading-[4.1] peer-placeholder-shown:text-black peer-placeholder-shown:before:border-transparent peer-placeholder-shown:after:border-transparent peer-focus:text-[11px] peer-focus:leading-tight peer-focus:text-primary peer-focus:before:!border-primary peer-focus:after:!border-primary peer-disabled:text-transparent peer-disabled:before:border-transparent peer-disabled:after:border-transparent peer-disabled:peer-placeholder-shown:text-primary"
//                                                         >
//                                                             Pin<span className="text-red-600">*</span>
//                                                         </FormLabel>
//                                                         <FormMessage />
//                                                     </FormItem>
//                                                 )}
//                                             />
//                                             <FormField
//                                                 control={form.control}
//                                                 name="businessAddress.landmark"
//                                                 render={({ field }) => (
//                                                     <FormItem className="relative w-full">
//                                                         <FormControl>
//                                                             <Input
//                                                                 type="text"
//                                                                 id="landmark"
//                                                                 autoComplete="off"
//                                                                 placeholder=""
//                                                                 className={cn(
//                                                                     'border-blue-gray-200 text-blue-gray-700 placeholder-shown:border-blue-gray-200 placeholder-shown:border-t-blue-gray-200 focus:border-1 disabled:bg-blue-gray-50 peer w-full rounded-md border bg-transparent px-3 py-3 font-sans text-sm font-normal shadow-xl outline outline-0 transition-all duration-200 placeholder-shown:border autofill:shadow-[inset_0_0_0px_1000px_rgb(255,255,255)] focus:border-primary focus:border-t-transparent focus:outline-0 disabled:border-0',
//                                                                     field.value ? 'border-t-transparent' : ''
//                                                                 )}
//                                                                 {...field}
//                                                             />
//                                                         </FormControl>
//                                                         <FormLabel
//                                                             htmlFor="landmark"
//                                                             className="before:content[' '] after:content[' '] before:border-blue-gray-200 after:border-blue-gray-200 peer-focus:before:border-t-1 peer-focus:before:border-l-1 peer-focus:after:border-t-1 peer-focus:after:border-r-1 pointer-events-none absolute -top-[13px] left-0 flex w-full select-none text-[11px] font-normal leading-tight text-black transition-all before:pointer-events-none before:mr-1 before:mt-[6.5px] before:box-border before:block before:h-1.5 before:w-2.5 before:rounded-tl-md before:border-l before:border-t before:transition-all after:pointer-events-none after:ml-1 after:mt-[6.5px] after:box-border after:block after:h-1.5 after:w-2.5 after:flex-grow after:rounded-tr-md after:border-r after:border-t after:transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:leading-[4.1] peer-placeholder-shown:text-black peer-placeholder-shown:before:border-transparent peer-placeholder-shown:after:border-transparent peer-focus:text-[11px] peer-focus:leading-tight peer-focus:text-primary peer-focus:before:!border-primary peer-focus:after:!border-primary peer-disabled:text-transparent peer-disabled:before:border-transparent peer-disabled:after:border-transparent peer-disabled:peer-placeholder-shown:text-primary"
//                                                         >
//                                                             Landmark
//                                                         </FormLabel>
//                                                         <FormMessage />
//                                                     </FormItem>
//                                                 )}
//                                             />
//                                             <FormField
//                                                 control={form.control}
//                                                 name="businessAddress.city"
//                                                 render={({ field }) => (
//                                                     <FormItem className="relative w-full">
//                                                         <FormControl>
//                                                             <Input
//                                                                 type="text"
//                                                                 id="city"
//                                                                 autoComplete="off"
//                                                                 placeholder=""
//                                                                 className={cn(
//                                                                     'border-blue-gray-200 text-blue-gray-700 placeholder-shown:border-blue-gray-200 placeholder-shown:border-t-blue-gray-200 focus:border-1 disabled:bg-blue-gray-50 peer w-full rounded-md border bg-transparent px-3 py-3 font-sans text-sm font-normal shadow-xl outline outline-0 transition-all duration-200 placeholder-shown:border autofill:shadow-[inset_0_0_0px_1000px_rgb(255,255,255)] focus:border-primary focus:border-t-transparent focus:outline-0 disabled:border-0',
//                                                                     field.value ? 'border-t-transparent' : ''
//                                                                 )}
//                                                                 {...field}
//                                                             />
//                                                         </FormControl>
//                                                         <FormLabel
//                                                             htmlFor="city"
//                                                             className="before:content[' '] after:content[' '] before:border-blue-gray-200 after:border-blue-gray-200 peer-focus:before:border-t-1 peer-focus:before:border-l-1 peer-focus:after:border-t-1 peer-focus:after:border-r-1 pointer-events-none absolute -top-[13px] left-0 flex w-full select-none text-[11px] font-normal leading-tight text-black transition-all before:pointer-events-none before:mr-1 before:mt-[6.5px] before:box-border before:block before:h-1.5 before:w-2.5 before:rounded-tl-md before:border-l before:border-t before:transition-all after:pointer-events-none after:ml-1 after:mt-[6.5px] after:box-border after:block after:h-1.5 after:w-2.5 after:flex-grow after:rounded-tr-md after:border-r after:border-t after:transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:leading-[4.1] peer-placeholder-shown:text-black peer-placeholder-shown:before:border-transparent peer-placeholder-shown:after:border-transparent peer-focus:text-[11px] peer-focus:leading-tight peer-focus:text-primary peer-focus:before:!border-primary peer-focus:after:!border-primary peer-disabled:text-transparent peer-disabled:before:border-transparent peer-disabled:after:border-transparent peer-disabled:peer-placeholder-shown:text-primary"
//                                                         >
//                                                             City<span className="text-red-600">*</span>
//                                                         </FormLabel>
//                                                         <FormMessage />
//                                                     </FormItem>
//                                                 )}
//                                             />
//                                             <FormField
//                                                 control={form.control}
//                                                 name="businessAddress.state"
//                                                 render={({ field }) => (
//                                                     <FormItem className="relative w-full">
//                                                         <FormControl>
//                                                             <Input
//                                                                 type="text"
//                                                                 id="state"
//                                                                 autoComplete="off"
//                                                                 placeholder=""
//                                                                 className={cn(
//                                                                     'border-blue-gray-200 text-blue-gray-700 placeholder-shown:border-blue-gray-200 placeholder-shown:border-t-blue-gray-200 focus:border-1 disabled:bg-blue-gray-50 peer w-full rounded-md border bg-transparent px-3 py-3 font-sans text-sm font-normal shadow-xl outline outline-0 transition-all duration-200 placeholder-shown:border autofill:shadow-[inset_0_0_0px_1000px_rgb(255,255,255)] focus:border-primary focus:border-t-transparent focus:outline-0 disabled:border-0',
//                                                                     field.value ? 'border-t-transparent' : ''
//                                                                 )}
//                                                                 {...field}
//                                                             />
//                                                         </FormControl>
//                                                         <FormLabel
//                                                             htmlFor="state"
//                                                             className="before:content[' '] after:content[' '] before:border-blue-gray-200 after:border-blue-gray-200 peer-focus:before:border-t-1 peer-focus:before:border-l-1 peer-focus:after:border-t-1 peer-focus:after:border-r-1 pointer-events-none absolute -top-[13px] left-0 flex w-full select-none text-[11px] font-normal leading-tight text-black transition-all before:pointer-events-none before:mr-1 before:mt-[6.5px] before:box-border before:block before:h-1.5 before:w-2.5 before:rounded-tl-md before:border-l before:border-t before:transition-all after:pointer-events-none after:ml-1 after:mt-[6.5px] after:box-border after:block after:h-1.5 after:w-2.5 after:flex-grow after:rounded-tr-md after:border-r after:border-t after:transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:leading-[4.1] peer-placeholder-shown:text-black peer-placeholder-shown:before:border-transparent peer-placeholder-shown:after:border-transparent peer-focus:text-[11px] peer-focus:leading-tight peer-focus:text-primary peer-focus:before:!border-primary peer-focus:after:!border-primary peer-disabled:text-transparent peer-disabled:before:border-transparent peer-disabled:after:border-transparent peer-disabled:peer-placeholder-shown:text-primary"
//                                                         >
//                                                             State<span className="text-red-600">*</span>
//                                                         </FormLabel>
//                                                         <FormMessage />
//                                                     </FormItem>
//                                                 )}
//                                             />
//                                         </div>
//                                     </div>
//                                 )}

//                                 {currentStep === 2 && (
//                                     <div className="flex flex-col gap-y-5">
//                                         <p className="my-4 text-xl font-medium">Confirm Details:</p>
//                                         <div className="mr-4">
//                                             <h3
//                                                 onClick={() => handleSectionClick('personal')}
//                                                 className="mb-2 flex cursor-pointer items-center justify-between border-b-2 pb-2 text-lg font-semibold"
//                                             >
//                                                 Personal Details
//                                                 <div
//                                                     onClick={() => handlePencilClick(0)}
//                                                     className="rounded-full bg-primary p-2 text-white"
//                                                 >
//                                                     <Pencil1Icon />
//                                                 </div>
//                                             </h3>
//                                             <div
//                                                 className={`collapsible ${expandedSection === 'personal' ? 'expanded' : 'collapsed'}`}
//                                             >
//                                                 <p>First Name: {form.watch('firstName')}</p>
//                                                 <p>Last Name: {form.watch('lastName')}</p>
//                                                 <p>Email: {form.watch('email')}</p>
//                                                 <p>Phone Number: {form.watch('phone_no')}</p>
//                                             </div>
//                                         </div>

//                                         {/* Company Details */}
//                                         <div className="mr-4">
//                                             <h3
//                                                 onClick={() => handleSectionClick('company')}
//                                                 className="mb-2 flex cursor-pointer items-center justify-between border-b-2 pb-2 text-lg font-semibold"
//                                             >
//                                                 Company Details
//                                                 <div
//                                                     onClick={() => handlePencilClick(1)}
//                                                     className="rounded-full bg-primary p-2 text-white"
//                                                 >
//                                                     <Pencil1Icon />
//                                                 </div>
//                                             </h3>
//                                             <div
//                                                 className={`collapsible ${expandedSection === 'company' ? 'expanded' : 'collapsed'}`}
//                                             >
//                                                 <p>Business Name: {form.watch('businessName')}</p>
//                                                 <p>Type of Business: {form.watch('typeOfBusiness')}</p>
//                                                 <p>
//                                                     Entity Type:{' '}
//                                                     {form.watch('entityType').split('_').join(' ')}
//                                                 </p>

//                                                 {/* Address Details */}
//                                                 <h3 className="font-semibold">Business Address: </h3>
//                                                 <p>
//                                                     Address Line 1:{' '}
//                                                     {form.watch('businessAddress.address_lane1')}
//                                                 </p>
//                                                 <p>
//                                                     Address Line 2:{' '}
//                                                     {form.watch('businessAddress.address_lane2') || 'N/A'}
//                                                 </p>
//                                                 <p>
//                                                     Landmark:{' '}
//                                                     {form.watch('businessAddress.landmark') || 'N/A'}
//                                                 </p>
//                                                 <p>City: {form.watch('businessAddress.city')}</p>
//                                                 <p>State: {form.watch('businessAddress.state')}</p>
//                                                 <p>Pin: {form.watch('businessAddress.Pin')}</p>
//                                             </div>
//                                         </div>

//                                         {/* Terms and Conditions Checkbox */}
//                                         <div className="flex items-center space-x-2">
//                                             <Checkbox
//                                                 id="remember"
//                                                 data-testid="remember"
//                                                 onCheckedChange={() => setChecked(prev => !prev)}
//                                                 defaultChecked={checked}
//                                             />
//                                             <Label htmlFor="remember">
//                                                 I agree to the{' '}
//                                                 <Link
//                                                     href="https://sharkship.in/terms"
//                                                     target="_blank"
//                                                     className="group relative text-blue-500"
//                                                 >
//                                                     Terms of Service
//                                                     <span className="absolute bottom-0 left-0 h-0.5 w-0 bg-blue-500 transition-all duration-500 group-hover:w-full"></span>
//                                                 </Link>{' '}
//                                                 and{' '}
//                                                 <Link
//                                                     href="https://sharkship.in/privacy"
//                                                     target="_blank"
//                                                     className="group relative text-blue-500"
//                                                 >
//                                                     Privacy Policy
//                                                     <span className="absolute bottom-0 left-0 h-0.5 w-0 bg-blue-500 transition-all duration-500 group-hover:w-full"></span>
//                                                 </Link>
//                                             </Label>
//                                         </div>
//                                     </div>
//                                 )}

//                                 <div className="flex w-full items-center justify-between">
//                                     {currentStep !== 0 && (
//                                         <div className="w-1/2">
//                                             <Button
//                                                 disabled={signUpVerifyMutation.isPending}
//                                                 className={cn(
//                                                     'rounded-full bg-gradient-to-bl from-[#184fa2] to-[#27aae2] px-6 text-white shadow-lg transition-all duration-200 ease-in-out hover:shadow-xl',
//                                                     {}
//                                                 )}
//                                                 type="button"
//                                                 onClick={prev}
//                                             >
//                                                 {signUpVerifyMutation.isPending ? (
//                                                     <Loader2
//                                                         size={20}
//                                                         className="animate-spin text-primary"
//                                                     />
//                                                 ) : (
//                                                     <>
//                                                         <ChevronLeftIcon />
//                                                         <span className="ml-2">Previous</span>
//                                                     </>
//                                                 )}
//                                             </Button>
//                                         </div>
//                                     )}

//                                     <div
//                                         className={cn('w-full', {
//                                             'w-1/2': currentStep !== 0
//                                         })}
//                                     >
//                                         <Button
//                                             disabled={
//                                                 signUpVerifyMutation.isPending ||
//                                                 (currentStep === 0 &&
//                                                     (!form.watch('firstName') ||
//                                                         !form.watch('lastName') ||
//                                                         !form.watch('password') ||
//                                                         !form.watch('email') ||
//                                                         !form.watch('phone_no'))) ||
//                                                 (currentStep === 1 &&
//                                                     (!form.watch('businessName') ||
//                                                         !form.watch('typeOfBusiness') ||
//                                                         !form.watch('businessAddress.address_lane1') ||
//                                                         !form.watch('businessAddress.city') ||
//                                                         !form.watch('businessAddress.state')))
//                                             }
//                                             className="w-full rounded-full bg-gradient-to-bl from-[#184fa2] to-[#27aae2] px-6 text-white shadow-lg transition-all duration-200 ease-in-out hover:shadow-xl"
//                                             type="button"
//                                             onClick={() => {
//                                                 if (currentStep === STEPS.length - 1) {
//                                                     form.handleSubmit(onSubmit)();
//                                                 } else {
//                                                     next();
//                                                 }
//                                             }}
//                                         >
//                                             {signUpVerifyMutation.isPending ? (
//                                                 <Loader2 size={20} className="animate-spin" />
//                                             ) : currentStep === STEPS.length - 1 ? (
//                                                 'Submit'
//                                             ) : (
//                                                 <>
//                                                     <span className="mr-2">Next</span>
//                                                     <ChevronRightIcon />
//                                                 </>
//                                             )}
//                                         </Button>
//                                     </div>
//                                 </div>
//                             </form>
//                         </Form>
//                     </div>
//                     <div className="relative my-4 w-full">
//                         <div className="absolute inset-0 flex items-center">
//                             <div className="w-full border-t border-gray-300"></div>
//                         </div>
//                         <div className="relative flex justify-center text-sm">
//                             <span className="bg-white px-2 text-gray-500">Or</span>
//                         </div>
//                     </div>
//                     {/* <div className="mb-4 flex w-full items-center justify-center">
//             <GoogleLogin />
//           </div> */}
//                     <div className="relative flex w-full items-center justify-center gap-2 py-4 text-base">
//                         Already have an account?
//                         <Link
//                             href="/sign-in"
//                             className="group relative text-sm font-semibold text-primary"
//                         >
//                             Login
//                             <span className="absolute bottom-0 left-0 h-0.5 w-0 bg-primary transition-all duration-500 group-hover:w-full"></span>
//                         </Link>
//                     </div>
//                 </CardContent>
//                 {/* <SignUpVerifyModal
//           isOpen={isOpen}
//           setOpen={setIsOpen}
//           formData={form.getValues()}
//           verifyData={signUpVerifyMutation.data}
//         /> */}
//             </div>
//         </>
//     );
// };

// export default SignUpForm;
