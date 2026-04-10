module.exports = {
  sendResult: (res, result, successStatus = 200, fallbackPayload = {}) => {
    if (!result.ok) {
      res.status(400).json({
        ok: false,
        message: result.message,
      });
      return;
    }

    res.status(successStatus).json({
      ok: true,
      message: result.message,
      data: result.data || fallbackPayload,
    });
  },
};
