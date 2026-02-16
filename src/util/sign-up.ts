export const createSignUpPayload = (values: any) => {
  return {
    otp: values.otp,
    verifyId: values.verifyId,
    firstName: values.firstName,
    middleName: values.middleName,
    lastName: values.lastName,
    password: values.password,
    email: values.email,
    businessName: values.businessName,
    typeOfBusiness: values.typeOfBusiness,
    entityType: values.entityType,
    source: values.source,
    phone_no: Number(values.phone_no),
    businessAddress: {
      address_lane1: values.address_lane1,
      address_lane2: values.address_lane2,
      landmark: values.landmark,
      city: values.city,
      state: values.state,
      Pin: values.Pin
    }
  };
};
